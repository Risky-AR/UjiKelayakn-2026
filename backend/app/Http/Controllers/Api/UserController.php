<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Membership;
use Barryvdh\DomPDF\Facade\Pdf;
use Tymon\JWTAuth\Facades\JWTAuth;
use Symfony\Component\HttpFoundation\Response;
use Carbon\Carbon;

class UserController extends Controller
{
    public function profile(Request $request)
    {
        try {
            $user = JWTAuth::user();

            if (!$user) {
                return response()->json([
                    'message' => 'Unauthorized: Invalid or missing token'
                ], Response::HTTP_UNAUTHORIZED);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role_id' => $user->role_id,
                ]
            ], Response::HTTP_OK);

        } catch (\Throwable $e) {
            return response()->json([
                'error' => 'Server error',
                'message' => $e->getMessage(),
                'line' => $e->getLine()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Return the authenticated user data.
     */
    public function index()
    {
        try {
            $user = JWTAuth::user();

            if (!$user) {
                return response()->json([
                    'message' => 'Unauthorized: Invalid or missing token'
                ], Response::HTTP_UNAUTHORIZED);
            }

            return response()->json([
                'success' => true,
                'data' => $user
            ], Response::HTTP_OK);

        } catch (\Throwable $e) {
            return response()->json([
                'error' => 'Server error',
                'message' => $e->getMessage(),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Fetch the logged-in user's transactions with relationships loaded.
     */
    public function transactions()
    {
        try {
            $user = JWTAuth::user();

            if (!$user) {
                return response()->json([
                    'message' => 'Unauthorized: Invalid or missing token'
                ], Response::HTTP_UNAUTHORIZED);
            }

            $transactions = $user->transactions()
                ->with(['membership', 'paymentProof'])
                ->orderBy('transaction_date', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $transactions
            ], Response::HTTP_OK);

        } catch (\Throwable $e) {
            return response()->json([
                'error' => 'Server error',
                'message' => $e->getMessage(),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Return the user's latest active membership.
     */
    public function membership()
    {
        try {
            $user = JWTAuth::user();

            if (!$user) {
                return response()->json([
                    'message' => 'Unauthorized: Invalid or missing token'
                ], Response::HTTP_UNAUTHORIZED);
            }

            $membership = $user->memberships()
                ->whereIn('status', ['active', 'approved'])
                ->where('end_date', '>=', Carbon::today())
                ->latest('end_date')
                ->first();

            if (!$membership) {
                return response()->json([
                    'success' => false,
                    'message' => 'No active membership found.'
                ], Response::HTTP_OK);
            }

            return response()->json([
                'success' => true,
                'data' => $membership
            ], Response::HTTP_OK);

        } catch (\Throwable $e) {
            return response()->json([
                'error' => 'Server error',
                'message' => $e->getMessage(),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function downloadReceipt($id)
    {
        try {
            $user = JWTAuth::user();

            if (!$user) {
                return response()->json([
                    'message' => 'Unauthorized: Invalid or missing token'
                ], Response::HTTP_UNAUTHORIZED);
            }

            $transaction = $user->transactions()
                ->with(['membership', 'paymentProof', 'user'])
                ->findOrFail($id);

            $pdf = Pdf::loadView('pdf.receipt', [
                'transaction' => $transaction,
                'generatedAt' => now(),
            ]);

            return $pdf->download("struk-gymflow-{$transaction->id}.pdf");

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Transaction not found.'
            ], Response::HTTP_NOT_FOUND);

        } catch (\Throwable $e) {
            return response()->json([
                'error' => 'Server error',
                'message' => $e->getMessage(),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Public endpoint - Return gym information and programs.
     */
    public function about()
    {
        try {
            $totalMembers = User::where('role_id', 2)->count();

            return response()->json([
                'success' => true,
                'data' => [
                    'name' => 'GymFlow',
                    'tagline' => 'Your Ultimate Fitness Destination',
                    'description' => 'GymFlow is a modern fitness center dedicated to helping you achieve your health and fitness goals. With state-of-the-art equipment, expert trainers, and a supportive community, we provide everything you need for your fitness journey.',
                    'stats' => [
                        'total_members' => $totalMembers,
                        'total_programs' => 4,
                        'trainers' => '50+',
                        'open_hours' => '24/7',
                    ],
                    'programs' => [
                        [
                            'name' => 'Strength',
                            'description' => 'Build muscle and increase your overall strength with our comprehensive strength training program featuring free weights, machines, and guided sessions.'
                        ],
                        [
                            'name' => 'HIIT',
                            'description' => 'High-Intensity Interval Training designed to maximize calorie burn and improve cardiovascular fitness through short bursts of intense exercise.'
                        ],
                        [
                            'name' => 'Yoga',
                            'description' => 'Improve flexibility, balance, and mental well-being with our yoga classes suitable for all levels, from beginners to advanced practitioners.'
                        ],
                        [
                            'name' => 'Endurance',
                            'description' => 'Boost your stamina and endurance with our specialized cardio and endurance training programs designed to push your limits.'
                        ],
                    ],
                ]
            ], Response::HTTP_OK);

        } catch (\Throwable $e) {
            return response()->json([
                'error' => 'Server error',
                'message' => $e->getMessage(),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
