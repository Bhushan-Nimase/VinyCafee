using System.Security.Cryptography;
using System.Text;

namespace VelvetVinylApi.Services
{
    public interface IPasswordService
    {
        string Hash(string password);

        /// <summary>
        /// Verifies a password. needsUpgrade is true when the stored value is a legacy
        /// plain-text password (or uses fewer iterations) and should be re-hashed.
        /// </summary>
        bool Verify(string password, string storedHash, out bool needsUpgrade);
    }

    /// <summary>
    /// PBKDF2-SHA256 password hashing using only built-in .NET APIs.
    /// Stored format: v1.{iterations}.{base64 salt}.{base64 hash}
    /// </summary>
    public class PasswordService : IPasswordService
    {
        private const string Prefix = "v1";
        private const int SaltSize = 16;
        private const int KeySize = 32;
        private const int Iterations = 210_000;

        public string Hash(string password)
        {
            var salt = RandomNumberGenerator.GetBytes(SaltSize);
            var key = Rfc2898DeriveBytes.Pbkdf2(password, salt, Iterations, HashAlgorithmName.SHA256, KeySize);
            return $"{Prefix}.{Iterations}.{Convert.ToBase64String(salt)}.{Convert.ToBase64String(key)}";
        }

        public bool Verify(string password, string storedHash, out bool needsUpgrade)
        {
            needsUpgrade = false;
            if (string.IsNullOrEmpty(password) || string.IsNullOrEmpty(storedHash))
                return false;

            var parts = storedHash.Split('.');
            if (parts.Length == 4 && parts[0] == Prefix && int.TryParse(parts[1], out var iterations))
            {
                try
                {
                    var salt = Convert.FromBase64String(parts[2]);
                    var expected = Convert.FromBase64String(parts[3]);
                    var actual = Rfc2898DeriveBytes.Pbkdf2(password, salt, iterations, HashAlgorithmName.SHA256, expected.Length);
                    needsUpgrade = iterations < Iterations;
                    return CryptographicOperations.FixedTimeEquals(actual, expected);
                }
                catch (FormatException)
                {
                    return false;
                }
            }

            // Legacy rows created before hashing was added hold the plain-text password.
            // Accept it once, then the caller re-hashes it (needsUpgrade).
            var given = Encoding.UTF8.GetBytes(password);
            var stored = Encoding.UTF8.GetBytes(storedHash);
            var match = given.Length == stored.Length && CryptographicOperations.FixedTimeEquals(given, stored);
            needsUpgrade = match;
            return match;
        }
    }
}
