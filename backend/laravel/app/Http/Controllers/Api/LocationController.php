<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Location;

class LocationController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'lat' => 'required|numeric',
            'lng' => 'required|numeric',
            'accuracy' => 'nullable|numeric',
            'speed' => 'nullable|numeric',
            'bearing' => 'nullable|numeric',
            'tracked_at' => 'nullable|date',
            'metadata' => 'nullable|array',
        ]);

        $data['tracked_at'] = $data['tracked_at'] ?? now();

        $location = Location::create($data);

        return response()->json(['success' => true, 'location' => $location], 201);
    }

    public function bulk(Request $request)
    {
        $validated = $request->validate([
            'points' => 'required|array|min:1',
            'points.*.lat' => 'required|numeric',
            'points.*.lng' => 'required|numeric',
            'points.*.tracked_at' => 'nullable|date',
        ]);

        $insert = [];
        foreach ($validated['points'] as $p) {
            $insert[] = [
                'lat' => $p['lat'],
                'lng' => $p['lng'],
                'accuracy' => $p['accuracy'] ?? null,
                'speed' => $p['speed'] ?? null,
                'bearing' => $p['bearing'] ?? null,
                'metadata' => json_encode($p['metadata'] ?? null),
                'tracked_at' => $p['tracked_at'] ?? now(),
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        \DB::table('locations')->insert($insert);

        return response()->json(['success' => true, 'inserted' => count($insert)], 201);
    }
}
