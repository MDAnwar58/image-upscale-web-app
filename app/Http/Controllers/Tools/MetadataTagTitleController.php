<?php

namespace App\Http\Controllers\Tools;

use App\Http\Controllers\Controller;
use App\Models\Deepseek;
use App\Models\Mistral;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MetadataTagTitleController extends Controller
{
    public function index()
    {
        if (auth()->check()) {
            $deepseek = Deepseek::where('user_id', auth()->id())->first();
            $mistral = Mistral::where('user_id', auth()->id())->first();
        } else {
            $deepseek = null;
            $mistral = null;
        }
        return Inertia::render('tools/metadata_tag_title/base', [
            'deepseek' => $deepseek,
            'mistral' => $mistral,
        ]);
    }
}
