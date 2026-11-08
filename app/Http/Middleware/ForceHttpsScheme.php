<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Symfony\Component\HttpFoundation\Response;
use Closure;

class ForceHttpsScheme
{
    /**
     * Handle an incoming request.
     *
     * Force HTTPS scheme for URL generation when behind Cloudflare or production.
     * Detects HTTPS from CF-Visitor header or X-Forwarded-Proto.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // 1. Check explicit env configuration (FORCE_HTTPS / APP_SCHEME)
        $forceHttpsConfig = config('app.force_https');
        if ($forceHttpsConfig !== null) {
            $forceHttps = filter_var($forceHttpsConfig, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
            if ($forceHttps === true) {
                URL::forceScheme('https');
                return $next($request);
            }
            if ($forceHttps === false) {
                // Explicitly disabled via FORCE_HTTPS=false
                return $next($request);
            }
        }

        $appScheme = config('app.scheme');
        if ($appScheme !== null) {
            if (strtolower((string) $appScheme) === 'https') {
                URL::forceScheme('https');
                return $next($request);
            }
            if (strtolower((string) $appScheme) === 'http') {
                return $next($request);
            }
        }

        // 2. Never force HTTPS when accessing via localhost / 127.0.0.1 unless explicitly forced above
        $isLocalHost = in_array($request->getHost(), ['localhost', '127.0.0.1', '::1'], true);
        if ($isLocalHost && !$request->isSecure()) {
            return $next($request);
        }

        // 3. Auto-detection for Cloudflare, Reverse Proxies, or configured HTTPS URL
        $cfVisitor = $request->header('CF-Visitor');
        $isCloudflareHttps = false;

        if ($cfVisitor) {
            $visitor = json_decode($cfVisitor, true);
            $isCloudflareHttps = isset($visitor['scheme']) && $visitor['scheme'] === 'https';
        }

        $isForwardedHttps = $request->header('X-Forwarded-Proto') === 'https';
        $isConfiguredHttps = str_starts_with((string) config('app.url'), 'https://');

        if ($isCloudflareHttps || $isForwardedHttps || $request->isSecure() || $isConfiguredHttps) {
            URL::forceScheme('https');

            // Also trust the proxy by setting the request as secure
            if ($isCloudflareHttps) {
                $request->server->set('HTTPS', 'on');
            }
        }

        return $next($request);
    }
}
