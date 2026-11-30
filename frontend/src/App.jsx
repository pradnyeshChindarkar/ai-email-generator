import TextField from "@mui/material/TextField";
import Container from "@mui/material/Container";
import { useState } from "react";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import axios from "axios";

function App() {
  const [emailContent, setEmailContent] = useState("");
  const [tone, setTone] = useState("");
  const [error, setError] = useState("");
  const [generatedReply, setGeneratedReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [isTextCopied, setisTextCopied] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.post(
        "http://localhost:8080/api/email/generate",
        { emailContent, tone },
      );
      setGeneratedReply(
        typeof response.data === "string"
          ? response.data
          : JSON.stringify(response.data),
      );
    } catch (error) {
      setError("Failed to generate email reply. Please try again later", error);
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <h3 style={{ marginBottom: "1rem" }}>Email Reply Generator</h3>
      <TextField
        rows={6}
        label="Sender's Email Content"
        fullWidth
        multiline
        variant="outlined"
        value={emailContent || ""}
        onChange={(e) => setEmailContent(e.target.value)}
        sx={{ marginBottom: "1rem" }}
      />
      <FormControl fullWidth>
        <InputLabel id="demo-simple-select-label">Tone (Optional)</InputLabel>
        <Select
          label="Tone (Optional)"
          onChange={(e) => setTone(e.target.value)}
          value={tone}
          sx={{ marginBottom: "1rem" }}
        >
          <MenuItem value={"Formal"}>Formal</MenuItem>
          <MenuItem value={"Informal"}>Informal</MenuItem>
          <MenuItem value={"Friendly"}>Friendly</MenuItem>
        </Select>
      </FormControl>
      <Button
        variant="outlined"
        sx={{ marginBottom: "1rem" }}
        disabled={!emailContent || loading}
        onClick={handleSubmit}
        loading={loading}
        loadingIndicator="Generating..."
      >
        Generate a Reply Content
      </Button>
      {error && <h4 style={{ color: "red" }}>{error}</h4>}
      <br />
      {true && (
        <>
          <TextField
            rows={6}
            multiline
            variant="outlined"
            fullWidth
            label="Generated Text"
            value={generatedReply || ""}
            aria-readonly
          />

          <Button
            variant="outlined"
            sx={{ mt: 2 }}
            onClick={() =>
              navigator.clipboard
                .writeText(generatedReply)
                .then(
                  () => {
                    setisTextCopied(true)
                  },
                  () => {
                    console.log("failed to copy");
                  },
                )
                .catch((e) => console.log(e))
            }
          >
            Copy to clipboard
          </Button>
          {isTextCopied && <span style={{textAlign:'center'}}>TextCopied</span>}
        </>
      )}
    </Container>
  );
}

export default App;
