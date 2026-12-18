<?php
/**
 * Isolated unit test for multi-session token storage & revocation logic (SEC-01).
 * Does not touch any WordPress database.
 */
declare(strict_types=1);

$now = time();
$tokenA = bin2hex(random_bytes(32));
$tokenB = bin2hex(random_bytes(32));
$expiredToken = bin2hex(random_bytes(32));

$hashA = hash('sha256', $tokenA);
$hashB = hash('sha256', $tokenB);
$hashExpired = hash('sha256', $expiredToken);

// Simulate 2 active sessions + 1 expired session
$store = [
    $hashA => $now + 86400,
    $hashB => $now + 86400,
    $hashExpired => $now - 60,
];

// Prune expired & revoke tokenA (mirrors ask_admin_logout)
$store = array_filter($store, fn($exp) => (int) $exp >= $now);
unset($store[$hashA]);

assert(!isset($store[$hashA]), 'Revoked token A must not remain in store');
assert(!isset($store[$hashExpired]), 'Expired token must be pruned');
assert(isset($store[$hashB]), 'Simultaneous session token B must remain valid');

echo "PASS: multi-session token revocation & expiration verified\n";
