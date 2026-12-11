import React from "react";
import {
  Box,
  HStack,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalBody,
  ModalCloseButton,
  ModalFooter,
  Image,
  Text,
  Button,
} from "@chakra-ui/react";

import success from "../../../../assets/images/success.png";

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
    <Modal isOpen={!!message} onClose={onClose} isCentered>
      <ModalOverlay />

      <ModalContent
        maxW="400px"
        mx="16px"
        transform="translateY(-60px)"
      >
        <ModalCloseButton
          color="#000"
          top="10px"
          right="10px"
          zIndex={10}
        />

        <ModalBody bg="#fff" pt="45px" pr="35px">
          <HStack spacing={3}>
            <Box
              p={["15px", "20px"]}
              display="flex"
              justifyContent="center"
              alignItems="center"
            >
              {type === "success" ? (
                <Image src={success} alt="Success" w="30px" />
              ) : (
                <Box
                  w="30px"
                  h="30px"
                  borderRadius="full"
                  bg="#E53E3E"
                  color="#fff"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  fontWeight="bold"
                  fontSize="20px"
                >
                  !
                </Box>
              )}
            </Box>

            <Box flex="1">
              <Text
                fontSize="18px"
                fontFamily="Open Sans"
                color="#000"
              >
                {message}
              </Text>
            </Box>
          </HStack>
        </ModalBody>

        <ModalFooter position="relative" h="80px">
          <Button
            position="absolute"
            top="20px"
            left="50%"
            transform="translateX(-50%)"
            color="#fff"
            w="185px"
            bg="#7FBD2C"
            fontSize="16px"
            _hover={{ bg: "#6DAA24" }}
            onClick={onClose}
          >
            Close
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default StatusPopup;