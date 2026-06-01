<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\JWTException;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        try {
            $user = JWTAuth::parseToken()->authenticate();
            
            // Check if user role is admin
            if ($user->role->name !== 'admin') {
                return response()->json([
                    'message' => 'Unauthorized - Admin access only'
                ], Response::HTTP_UNAUTHORIZED);
            }
            
        } catch (JWTException $e) {
            return response()->json([
                'message' => 'Token could not be parsed'
            ], Response::HTTP_UNAUTHORIZED);
        }

        return $next($request);
    }
}