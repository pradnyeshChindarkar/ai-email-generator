package backend.email_writer.app;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class EmailGeneratorService {

    HttpClient client = HttpClient.newHttpClient();

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${gemini.api.url}")
    private String geminiURL;

    @Value("${gemini.api.key}")
    private String geminiAPIKey;

    public String generateEmailReply(EmailRequest emailRequest) {
        // building a prompt
        String prompt = promptBuilder(emailRequest);
        // structuring the request
        // {
        // "contents": [{"parts": [{"text": "Explain how AI works in a few words"}] }]
        // }
        Map<String, Object> requestBody = Map.of(
                "contents", new Object[] {
                        Map.of("parts", new Object[] {
                                Map.of("text", prompt)
                        })
                });

        // getting response
        try {
            String jsonBody = objectMapper.writeValueAsString(requestBody);
            String url = geminiURL;

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .header("X-goog-api-key", geminiAPIKey)
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            System.out.println(response.body());
            JsonNode jsonNode = objectMapper.readTree(response.body());
            return jsonNode
                    .path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text")
                    .asString();

        } catch (Exception e) {
            throw new RuntimeException("Error while getting response: ", e);
        }

    }

    private String promptBuilder(EmailRequest emailRequest) {
        StringBuilder prompt = new StringBuilder();
        prompt.append(
                "Generate an email reply for the following email content. Do not generate a 'Subject line'");
        if (emailRequest.getTone() != null && !emailRequest.getTone().isEmpty()) {
            prompt.append(". Reply must be in ").append(emailRequest.getTone()).append(" tone");
        }else{
            prompt.append(". Reply must be in ").append("professional tone");
        }
        
        if (!emailRequest.getInstructions().isEmpty() && emailRequest.getInstructions() != null) {
            prompt.append("\n Follow this instructions while generating an email: ")
                    .append(emailRequest.getInstructions());
        }
        prompt.append("\nSender's Email:\n").append(emailRequest.getEmailContent());
        return prompt.toString();
    }
}
