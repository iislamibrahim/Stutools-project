using System;

class Program
{
    static void Main()
    {
        Console.WriteLine("Admin: " + BCrypt.Net.BCrypt.HashPassword("Admin@123456", 11));
        Console.WriteLine("User: " + BCrypt.Net.BCrypt.HashPassword("Password@123", 11));
    }
}
