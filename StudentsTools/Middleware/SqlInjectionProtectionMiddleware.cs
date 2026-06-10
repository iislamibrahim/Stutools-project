using System.Text.RegularExpressions;
using System.Text;
namespace StudentsTools.Middleware
{
    public class SqlInjectionProtectionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<SqlInjectionProtectionMiddleware> _logger;

        // Common SQL injection patterns
        private static readonly Regex SqlInjectionRegex = new Regex(
            @"(?i)(--|;|\b(ALTER|CREATE|DELETE|DROP|EXEC(UTE){0,1}|INSERT( +INTO){0,1}|MERGE|SELECT|UPDATE|UNION( +ALL){0,1})\b)",
            RegexOptions.Compiled | RegexOptions.IgnoreCase);

        public SqlInjectionProtectionMiddleware(RequestDelegate next, ILogger<SqlInjectionProtectionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }
        public async Task InvokeAsync(HttpContext context)
        {
            // 1. Sanitize Query Strings
            if (context.Request.QueryString.HasValue)
            {
                var decodedQuery = Uri.UnescapeDataString(context.Request.QueryString.Value);
                if (SqlInjectionRegex.IsMatch(decodedQuery))
                {
                    _logger.LogWarning("SQL Injection attempt detected in Query String: {Query}", decodedQuery);
                    context.Response.StatusCode = StatusCodes.Status400BadRequest;
                    await context.Response.WriteAsJsonAsync(new { error = "Invalid characters detected in request." });
                    return;
                }
            }
            await _next(context);
        }
    }
}
