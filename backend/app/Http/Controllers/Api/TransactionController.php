<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Membership;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Symfony\Component\HttpFoundation\Response;
use Tymon\JWTAuth\Facades\JWTAuth;

class TransactionController extends Controller
{
    private const VISIT_PRICE = 25000;

    private const MEMBERSHIP_PRICES = [
        1 => 180000,
        2 => 350000,
        3 => 510000,
        4 => 660000,
        5 => 800000,
        6 => 930000,
    ];

    public function processPayment(Request $request)
    {
        $user = JWTAuth::user();

        $validator = Validator::make($request->all(), [
            'service_type' => 'required|in:visit,membership',
            'amount' => 'required|numeric',
            'payment_method' => 'required|in:transfer,cash',
            'payment_proof' => 'required_if:payment_method,transfer|nullable|image|mimes:jpeg,png,jpg|max:2048',
            'duration_months' => 'required_if:service_type,membership|nullable|integer|in:1,2,3,4,5,6',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $durationMonths = $request->service_type === 'membership'
            ? (int) $request->duration_months
            : null;
        $expectedAmount = $request->service_type === 'visit'
            ? self::VISIT_PRICE
            : self::MEMBERSHIP_PRICES[$durationMonths];

        if ((int) $request->amount !== $expectedAmount) {
            return response()->json([
                'message' => 'Nominal pembayaran tidak sesuai paket.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $filePath = null;
        if ($request->hasFile('payment_proof')) {
            $filePath = $request->file('payment_proof')->store('payment_proofs', 'public');
        }

        $result = DB::transaction(function () use ($request, $user, $durationMonths, $filePath) {
            $startDate = now();
            $endDate = $request->service_type === 'membership'
                ? $startDate->copy()->addMonths($durationMonths)
                : $startDate->copy()->addDay();

            $membership = Membership::create([
                'user_id' => $user->id,
                'type' => $request->service_type === 'membership' ? 'membership' : 'daily_visit',
                'duration_months' => $durationMonths,
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
                'status' => 'pending',
            ]);

            $transaction = Transaction::create([
                'user_id' => $user->id,
                'membership_id' => $membership->id,
                'amount' => $request->amount,
                'payment_method' => $request->payment_method,
                'payment_status' => 'pending',
                'transaction_date' => now(),
            ]);

            if ($filePath) {
                $transaction->paymentProof()->create([
                    'file_path' => $filePath,
                    'uploaded_at' => now(),
                ]);
            }

            return $transaction->load('membership', 'paymentProof');
        });

        return response()->json([
            'message' => 'Payment submitted successfully',
            'transaction' => $result,
        ], Response::HTTP_CREATED);
    }
}
