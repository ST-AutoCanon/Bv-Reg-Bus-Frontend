import React from "react";
import {
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  CloseButton,
} from "@chakra-ui/react";

type StatusPopupProps = {
  message: string;
  type: "success" | "error";
  onClose: () => void;
};

const StatusPopup: React.FC<StatusPopupProps> = ({
  message,
  type,
  onClose,
}) => {
  if (!message) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: "24px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9999,
        width: "min(420px, calc(100vw - 32px))",
      }}
    >
      <Alert
        status={type}
        variant="solid"
        borderRadius="lg"
        boxShadow="lg"
        alignItems="flex-start"
        pr={10}
      >
        <AlertIcon mt={1} />

        <div style={{ flex: 1 }}>
          <AlertTitle>{type === "success" ? "Success" : "Error"}</AlertTitle>
          <AlertDescription>{message}</AlertDescription>
        </div>

        <CloseButton
          position="absolute"
          right="8px"
          top="8px"
          onClick={onClose}
        />
      </Alert>
    </div>
  );
};

export default StatusPopup;
