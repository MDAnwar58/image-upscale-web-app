<?php

namespace App\Http\Controllers\Tools;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MicroStockNicheResearchController extends Controller
{
    public function index()
    {
        return Inertia::render('tools/micro_stock_niche_research/base');
    }
}
