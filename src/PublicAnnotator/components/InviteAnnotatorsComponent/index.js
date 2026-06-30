import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box, Button, Input, Text, Badge, Stack, HStack, Divider,
  Alert, AlertIcon, Spinner, Tooltip, useClipboard,
} from "@chakra-ui/react";
import {
  createPrivateAnnotator,
  getPrivateAnnotators,
  togglePrivateAnnotatorStatus,
  resendPrivateAnnotatorInvitation,
} from "../../../features/public-annotator/thunk";

const BASE_URL = "https://euphonious-puffpuff-74704e.netlify.app";

function CopyLinkButton({ token }) {
  const link = `${BASE_URL}/private-annotator/annotate?token=${token}`;
  const { hasCopied, onCopy } = useClipboard(link);
  return (
    <Tooltip label={link} placement="top" maxW="400px">
      <Button size="sm" variant="outline" onClick={onCopy}>
        {hasCopied ? "Copied!" : "Copy Link"}
      </Button>
    </Tooltip>
  );
}

export default function InviteAnnotatorsComponent({ projectURL }) {
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const annotators = useSelector((state) => state.publicAnnotator.privateAnnotators);
  const loaded = useSelector((state) => state.publicAnnotator.privateAnnotatorsLoaded);

  useEffect(() => {
    dispatch(getPrivateAnnotators([projectURL]));
  }, [projectURL]);

  const handleInvite = () => {
    if (!email) return;
    setSubmitting(true);
    setMessage(null);
    const username = email.split("@")[0];
    dispatch(createPrivateAnnotator([projectURL, email, username]))
      .unwrap()
      .then(() => {
        setMessage({ type: "success", text: `Invited ${email} — copy their link below to share manually.` });
        setEmail("");
        dispatch(getPrivateAnnotators([projectURL]));
      })
      .catch((err) => {
        const detail = err?.detail || "";
        if (detail.includes("already invited")) {
          setMessage({ type: "warning", text: `${email} is already invited. Use "Copy Link" below to share their link.` });
        } else if (detail.includes("already exists")) {
          setMessage({ type: "error", text: `A user with that username already exists. Try a different email.` });
        } else {
          setMessage({ type: "error", text: "Failed to send invitation. Please try again." });
        }
      })
      .finally(() => setSubmitting(false));
  };

  const handleToggle = (token, currentStatus) => {
    dispatch(togglePrivateAnnotatorStatus([projectURL, token, !currentStatus]))
      .then(() => dispatch(getPrivateAnnotators([projectURL])));
  };

  const handleResend = (token) => {
    dispatch(resendPrivateAnnotatorInvitation([projectURL, token]));
  };

  return (
    <Stack spacing={6}>
      <Box>
        <Text fontSize="md" mb={3} color="gray.600">
          Invite annotators by email. Each person gets a personal link — their ratings are tracked by email in export data.
        </Text>
        <HStack>
          <Input
            placeholder="annotator@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleInvite()}
            type="email"
          />
          <Button colorScheme="teal" onClick={handleInvite} isLoading={submitting}
            loadingText="Inviting" minW="120px">
            Invite
          </Button>
        </HStack>
        {message && (
          <Alert status={message.type} mt={3} borderRadius="md">
            <AlertIcon />{message.text}
          </Alert>
        )}
      </Box>

      <Divider />

      <Box>
        <Text fontSize="lg" fontWeight="bold" mb={3}>
          Invited Annotators ({annotators.length})
        </Text>
        {!loaded ? (
          <Spinner />
        ) : annotators.length === 0 ? (
          <Text color="gray.500">No annotators invited yet.</Text>
        ) : (
          <Stack spacing={3}>
            {annotators.map((a) => (
              <Box key={a.token} p={3} borderWidth="1px" borderRadius="md">
                <HStack justify="space-between" mb={1}>
                  <Box>
                    <Text fontWeight="medium">{a.email}</Text>
                    <Badge colorScheme={a.is_active ? "green" : "gray"}>
                      {a.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </Box>
                  <HStack>
                    <CopyLinkButton token={a.token} />
                    <Button size="sm" variant="outline" onClick={() => handleResend(a.token)}>
                      Resend Email
                    </Button>
                    <Button size="sm" colorScheme={a.is_active ? "red" : "green"} variant="outline"
                      onClick={() => handleToggle(a.token, a.is_active)}>
                      {a.is_active ? "Deactivate" : "Activate"}
                    </Button>
                  </HStack>
                </HStack>
              </Box>
            ))}
          </Stack>
        )}
      </Box>
    </Stack>
  );
}
