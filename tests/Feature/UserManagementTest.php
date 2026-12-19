<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to login from module pages', function () {
    $this->get('/pendaftaran')->assertRedirect(route('login'));
    $this->get('/admin/users')->assertRedirect(route('login'));
});

test('registered users cannot choose the admin role', function () {
    $this->post('/register', [
        'name' => 'Mahasiswa',
        'email' => 'mahasiswa@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'role' => 'admin',
    ])->assertRedirect('/dashboard');

    expect(User::where('email', 'mahasiswa@example.com')->first()->isAdmin())->toBeFalse();
});

test('users cannot open the user management page', function () {
    $this->actingAs(User::factory()->create())
        ->get('/admin/users')
        ->assertForbidden();
});

test('admins can see the user list rendered by the module page', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->get('/admin/users')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('UserManagement::index', false)
            ->has('users.data', 1));
});

test('admins can create a user', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->post('/admin/users', [
            'name' => 'User Baru',
            'email' => 'baru@example.com',
            'role' => 'user',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])
        ->assertRedirect('/admin/users')
        ->assertSessionHas('success');

    $this->assertDatabaseHas('users', [
        'email' => 'baru@example.com',
        'role' => 'user',
    ]);
});

test('admins cannot demote or delete their own account', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->put("/admin/users/{$admin->id}", [
            'name' => $admin->name,
            'email' => $admin->email,
            'role' => 'user',
        ])
        ->assertSessionHasErrors('role');

    $this->actingAs($admin)
        ->delete("/admin/users/{$admin->id}")
        ->assertSessionHas('error');

    $this->assertDatabaseHas('users', ['id' => $admin->id, 'role' => 'admin']);
});
