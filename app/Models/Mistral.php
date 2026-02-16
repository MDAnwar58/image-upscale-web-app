<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Mistral extends Model
{
    protected $fillable = [
        'user_id',
        'api_key',
    ];
}
