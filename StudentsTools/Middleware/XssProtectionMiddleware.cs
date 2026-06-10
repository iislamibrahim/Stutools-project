using Microsoft.AspNetCore.Http;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace StudentsTools.Middleware
{
    public class XssProtectionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<XssProtectionMiddleware> _logger;

        // Regex to detect common XSS payloads (e.g., <script>, javascript:, onerror=)
        private static readonly Regex XssRegex = new Regex(
            @"(?i)(<script.*?>|javascript:|vbscript:|onload=|onerror=|onmouseover=|onfocus=|document\.cookie)",
            RegexOptions.Compiled | RegexOptions.IgnoreCase);

        public XssProtectionMiddleware(RequestDelegate next, ILogger<XssProtectionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            if (context.Request.QueryString.HasValue)
            {
                var decodedQuery = Uri.UnescapeDataString(context.Request.QueryString.Value);
                if (XssRegex.IsMatch(decodedQuery))
                {
                    _logger.LogWarning("XSS attempt detected in Query String: {Query}", decodedQuery);
                    context.Response.StatusCode = StatusCodes.Status400BadRequest;
                    await context.Response.WriteAsJsonAsync(new { error = "Malicious script tags or XSS patterns detected." });
                    return;
                }
            }
            context.Response.OnStarting(() =>
            {
                if (!context.Response.Headers.ContainsKey("X-XSS-Protection"))
                {
                    context.Response.Headers.Append("X-XSS-Protection", "1; mode=block");
                }
                if (!context.Response.Headers.ContainsKey("X-Content-Type-Options"))
                {
                    context.Response.Headers.Append("X-Content-Type-Options", "nosniff");
                }
                if (!context.Response.Headers.ContainsKey("Content-Security-Policy"))
                {
                    context.Response.Headers.Append("Content-Security-Policy", "default-src 'self'; script-src 'self'; object-src 'none';");
                }
                return Task.CompletedTask;
            });

            await _next(context);
        }
    }
}
