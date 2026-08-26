package backend.email_writer.app;

import lombok.Data;

@Data
public class EmailRequest {
    // sender's email
    private String emailContent;

    //tone we need in our reply
    private String tone;
}
