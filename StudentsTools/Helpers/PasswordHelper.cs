namespace StudentsTools.API.Helpers;

public static class PasswordHelper
{
    // Hash a plain-text password
    public static string Hash(string password)
        => BCrypt.Net.BCrypt.HashPassword(password, workFactor: 12);

    // Verify plain-text against stored hash
    public static bool Verify(string password, string hash)
        => BCrypt.Net.BCrypt.Verify(password, hash);
}
