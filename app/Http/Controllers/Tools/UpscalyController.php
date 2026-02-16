<?php

namespace App\Http\Controllers\Tools;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UpscalyController extends Controller
{
    public function index()
    {
        return Inertia::render('tools/upscaly/base');
    }
}
