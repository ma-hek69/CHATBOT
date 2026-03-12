using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Json;
using System.Text.Json;

namespace ChatGPTChatBot.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ChatBotController : ControllerBase
{
    private readonly IHttpClientFactory _factory;
    private readonly string _apiKey;

    public ChatBotController(IHttpClientFactory factory, IConfiguration config)
    {
        _factory = factory;

        _apiKey = (config["Gemini:ApiKey"] ?? "").Trim();

        if (string.IsNullOrWhiteSpace(_apiKey))
            throw new InvalidOperationException("Missing Gemini:ApiKey. Add it to appsettings.json or appsettings.Development.json under Gemini:ApiKey.");

        //if (_apiKey.Equals("AIzaSyBF5FFKUuZ98IpP737K5E7DHsKQj8Xb1LU", StringComparison.OrdinalIgnoreCase))
        //    throw new InvalidOperationException("Gemini:ApiKey is still set to the placeholder value. Replace it with your real Gemini API key.");
    }

    public record ChatRequest(string message);

    [HttpPost("chat")]
    public async Task<IActionResult> Chat([FromBody] ChatRequest req, CancellationToken cancellationToken)
    {
        if (req is null || string.IsNullOrWhiteSpace(req.message))
            return BadRequest(new { error = "Message cannot be empty." });

        var http = _factory.CreateClient();

        var url =
     "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent" +
     $"?key={_apiKey}";

        var payload = new
        {
            contents = new[]
            {
                new
                {
                    role = "user",
                    parts = new[] { new { text = req.message } }
                }
            }
        };

        using var resp = await http.PostAsJsonAsync(url, payload, cancellationToken);
        var json = await resp.Content.ReadAsStringAsync(cancellationToken);

        if (!resp.IsSuccessStatusCode)
            return BadRequest(new { error = json });

        // Extract answer text from Gemini response (fallback to raw JSON if shape differs)
        string? answer = null;

        try
        {
            using var doc = JsonDocument.Parse(json);

            if (doc.RootElement.TryGetProperty("candidates", out var candidates) &&
                candidates.ValueKind == JsonValueKind.Array &&
                candidates.GetArrayLength() > 0)
            {
                var candidate0 = candidates[0];

                if (candidate0.TryGetProperty("content", out var content) &&
                    content.TryGetProperty("parts", out var parts) &&
                    parts.ValueKind == JsonValueKind.Array &&
                    parts.GetArrayLength() > 0)
                {
                    var part0 = parts[0];
                    if (part0.TryGetProperty("text", out var textEl))
                        answer = textEl.GetString();
                }
            }
        }
        catch
        {
            // ignore parse errors; return raw response below
        }

        if (string.IsNullOrWhiteSpace(answer))
            return Ok(new { answer = (string?)null, raw = json });

        return Ok(new { answer });
    }
}