using System;
using Microsoft.Data.SqlClient;

class Program
{
    static void Main()
    {
        string hash = BCrypt.Net.BCrypt.HashPassword("Password123!");
        Console.WriteLine("HASH_RESULT=" + hash);
    }
}
