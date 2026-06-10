using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("messages")]
public class Message
{
    [Key]
    [Column("message_id")]
    public int MessageId { get; set; }

    [Column("request_id")]
    public int RequestId { get; set; }

    [Column("sender_user_id")]
    public int SenderUserId { get; set; }

    [Column("receiver_user_id")]
    public int ReceiverUserId { get; set; }

    [Required]
    [Column("message_body")]
    public string MessageBody { get; set; } = string.Empty;

    [Column("sent_at")]
    public DateTime SentAt { get; set; } = DateTime.UtcNow;

    [Column("is_read")]
    public bool IsRead { get; set; } = false;

    [Column("image_url")]
    public string? ImageUrl { get; set; }

    // Navigation
    [ForeignKey("RequestId")]
    public SwapRequest? SwapRequest { get; set; }

    [ForeignKey("SenderUserId")]
    public User? Sender { get; set; }

    [ForeignKey("ReceiverUserId")]
    public User? Receiver { get; set; }
}
