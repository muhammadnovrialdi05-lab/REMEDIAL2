<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case Pelamar = 'pelamar';
    case User = 'user';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Admin',
            self::Pelamar => 'Pelamar',
            self::User => 'User lama',
        };
    }
}
