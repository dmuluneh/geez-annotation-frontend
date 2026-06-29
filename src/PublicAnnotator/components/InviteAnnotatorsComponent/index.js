import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Button,
  Input,
  Text,
  Badge,
  Stack,
  HStack,
  Divider,
  Alert,
  AlertIcon,
  Spinner,
} from "@chakra-ui/react";
import {
  createPrivateAnnotator,
  getPrivateAnnotators,
  togglePrivateAnnotatorStatus,
  resendPrivateAnnotatorInvitation,
} from "../../../features/public-annotator/thunk";

export default function InviteAnnotatorsComponent({ projectURL }) {
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const annotators = useSelector(
    (state) => state.publicAnnotator.privateAnnotators
  );
  const loaded = useSelector(
    (state) => state.publicAnnotator.privateAnnotatorsLoaded
  );

  useEffect(() => {
    if (!loaded) {
      dispatch(getPrivateAnnotators([projectURL]));
    }
  }, [projectURL]);

  const handleInvite = () => {
    if (!email) return;
    setSubmitting(true);
    setMessage(null);
    const username = email.split("@")[0];
    dispatch(createPrivateAnnotator([projectURL, email, username]))
      .unwrap()
      .then(() => {
        setMessage({ type: "success", text: `Invitation sent to ${email}` });
        setEmail("");
      })
      .catch(() => {
        setMessage({ type: "error", text: "Failed to send invitation. The email may already be invited." });
      })
      .finally(() => setSubmitting(false));
  };

  const handleToggle = (token, currentStatus) => {
    dispatch(togglePrivateAnnotatorStatus([projectURL, token, !currentStatus]));
  };

  const handleResend = (token) => {
    dispatch(resendPrivateAnnotatorInvitation([projectURL, token]));
  };

  return (
    <Stack spacing={6}>
      <Box>
        <Text fontSize="md" mb={3} color="gray.600">
          Invite annotators by email. Each person receives a personal link — their ratings will be tracked by email in your export data.
        </Text>
        <HStack>
          <Input
            placeholder="annotator@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleInvite()}
            type="email"
          />
          <Button
            colorScheme="teal"
            onClick={handleInvite}
            isLoading={submitting}
            loadingText="Sending"
            minW="120px"
          >
            Invite
          </Button>
        </HStack>
        {message && (
          <Alert status={message.type} mt={3} borderRadius="md">
            <AlertIcon />
            {message.text}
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
              <HStack
                key={a.token}
                justify="space-between"
                p={3}
                borderWidth="1px"
                borderRadius="md"
              >
                <Box>
                  <Text fontWeight="medium">{a.email}</Text>
                  <Badge colorScheme={a.is_active ? "green" : "gray"}>
                    {a.is_active ? "Active" : "Inactive"}
                  </Badge>
                </Box>
                <HStack>
                  <Button size="sm" variant="outline" onClick={() => handleResend(a.token)}>
                    Resend Link
                  </Button>
                  <Button
                    size="sm"
                    colorScheme={a.is_active ? "red" : "green"}
                    variant="outline"
                    onClick={() => handleToggle(a.token, a.is_active)}
                  >
                    {a.is_active ? "Deactivate" : "Activate"}
                  </Button>
                </HStack>
              </HStack>
            ))}
          </Stack>
        )}
      </Box>
    </Stack>
  );
}
