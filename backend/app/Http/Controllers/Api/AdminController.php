<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Membership;
use App\Models\Transaction;
use App\Models\User;
use App\Models\Visit;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class AdminController extends Controller
{
    public function dashboard()
    {
        $today = Carbon::today();

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => [
                    'total_members' => User::whereHas('role', fn ($query) => $query->where('name', 'user'))->count(),
                    'active_memberships' => Membership::where('status', 'active')->where('end_date', '>=', $today)->count(),
                    'inactive_members' => User::whereHas('role', fn ($query) => $query->where('name', 'user'))
                        ->whereDoesntHave('memberships', fn ($query) => $query->where('status', 'active')->where('end_date', '>=', $today))
                        ->count(),
                    'pending_payments' => Transaction::where('payment_status', 'pending')->count(),
                    'daily_visits_today' => Visit::whereDate('visit_date', $today)->count(),
                ],
                'recent_transactions' => Transaction::with(['user', 'membership', 'paymentProof'])
                    ->latest('transaction_date')
                    ->take(10)
                    ->get(),
            ],
        ], Response::HTTP_OK);
    }

    public function verifyPayments()
    {
        $pendingTransactions = Transaction::whereIn('payment_status', ['pending', 'rejected'])
            ->with(['user', 'membership', 'paymentProof'])
            ->latest('transaction_date')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $pendingTransactions,
        ], Response::HTTP_OK);
    }

    public function reopenPayment($id)
    {
        $transaction = DB::transaction(function () use ($id) {
            $transaction = Transaction::with(['membership', 'user', 'paymentProof'])->lockForUpdate()->findOrFail($id);

            if ($transaction->payment_status !== 'rejected') {
                return $transaction->fresh(['membership', 'user', 'paymentProof']);
            }

            $transaction->update(['payment_status' => 'pending']);

            if ($transaction->membership) {
                $transaction->membership->update(['status' => 'pending']);
            }

            return $transaction->fresh(['membership', 'user', 'paymentProof']);
        });

        return response()->json([
            'success' => true,
            'message' => 'Pembayaran dikembalikan ke pending.',
            'data' => $transaction,
        ], Response::HTTP_OK);
    }

    public function verifyPayment(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:success,rejected,approved',
        ]);

        $status = $request->status === 'approved' ? 'success' : $request->status;

        $transaction = DB::transaction(function () use ($id, $status) {
            $transaction = Transaction::with(['membership', 'user', 'paymentProof'])->lockForUpdate()->findOrFail($id);
            $transaction->update(['payment_status' => $status]);

            if ($transaction->membership) {
                $transaction->membership->update([
                    'status' => $status === 'success' ? 'active' : 'rejected',
                ]);

                if ($status === 'success' && $transaction->membership->type === 'daily_visit') {
                    Visit::firstOrCreate(
                        [
                            'user_id' => $transaction->user_id,
                            'visit_date' => Carbon::today()->toDateString(),
                        ],
                        [
                            'check_in_time' => now()->format('H:i:s'),
                            'check_out_time' => null,
                        ]
                    );
                }
            }

            return $transaction->fresh(['membership', 'user', 'paymentProof']);
        });

        return response()->json([
            'success' => true,
            'message' => $status === 'success' ? 'Pembayaran berhasil diverifikasi.' : 'Pembayaran ditolak.',
            'data' => $transaction,
        ], Response::HTTP_OK);
    }

    public function viewPaymentProof($id)
    {
        $transaction = Transaction::with('paymentProof')->findOrFail($id);

        if (!$transaction->paymentProof || !Storage::disk('public')->exists($transaction->paymentProof->file_path)) {
            return response()->json([
                'success' => false,
                'message' => 'Bukti pembayaran tidak ditemukan.',
            ], Response::HTTP_NOT_FOUND);
        }

        $path = Storage::disk('public')->path($transaction->paymentProof->file_path);

        return response()->file($path, [
            'Content-Type' => mime_content_type($path) ?: 'application/octet-stream',
        ]);
    }

    public function activeMembers()
    {
        $today = Carbon::today();

        $activeMembers = User::whereHas('role', fn ($query) => $query->where('name', 'user'))
            ->whereHas('memberships', fn ($query) => $query->where('status', 'active')->where('end_date', '>=', $today))
            ->with(['memberships' => fn ($query) => $query->latest('end_date')])
            ->get();

        return response()->json(['success' => true, 'data' => $activeMembers], Response::HTTP_OK);
    }

    public function deleteMember($id)
    {
        $member = User::whereHas('role', fn ($query) => $query->where('name', 'user'))
            ->with(['transactions.paymentProof'])
            ->findOrFail($id);

        DB::transaction(function () use ($member) {
            foreach ($member->transactions as $transaction) {
                if ($transaction->paymentProof?->file_path) {
                    Storage::disk('public')->delete($transaction->paymentProof->file_path);
                }
            }

            $member->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'Member dan seluruh data terkait berhasil dihapus.',
        ], Response::HTTP_OK);
    }

    public function inactiveMembers()
    {
        $today = Carbon::today();

        $inactiveMembers = User::whereHas('role', fn ($query) => $query->where('name', 'user'))
            ->whereDoesntHave('memberships', fn ($query) => $query->where('status', 'active')->where('end_date', '>=', $today))
            ->with(['memberships' => fn ($query) => $query->latest('end_date')])
            ->get();

        return response()->json(['success' => true, 'data' => $inactiveMembers], Response::HTTP_OK);
    }

    public function dailyVisits()
    {
        $visits = Visit::with('user')
            ->orderByDesc('visit_date')
            ->orderByDesc('check_in_time')
            ->get();

        return response()->json(['success' => true, 'data' => $visits], Response::HTTP_OK);
    }

    public function exportTransactions()
    {
        $transactions = Transaction::with(['user', 'membership'])->latest('transaction_date')->get();
        $pdf = Pdf::loadView('pdf.transactions', [
            'transactions' => $transactions,
            'generatedAt' => now(),
        ])->setPaper('a4', 'landscape');

        return $pdf->download('laporan-transaksi-' . now()->format('Ymd-His') . '.pdf');
    }

    public function exportMembers()
    {
        $members = User::whereHas('role', fn ($query) => $query->where('name', 'user'))
            ->with(['memberships' => fn ($query) => $query->latest('end_date')])
            ->orderBy('name')
            ->get();

        $pdf = Pdf::loadView('pdf.members', [
            'members' => $members,
            'generatedAt' => now(),
        ])->setPaper('a4', 'landscape');

        return $pdf->download('laporan-member-' . now()->format('Ymd-His') . '.pdf');
    }
}
