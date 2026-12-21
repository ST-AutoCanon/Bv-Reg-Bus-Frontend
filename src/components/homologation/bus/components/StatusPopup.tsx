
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
        maxW="340px"
        mx="16px"
        transform="translateY(-40px)"
      >
        <ModalCloseButton color="#000" top="8px" right="8px" zIndex={10} />

        <ModalBody bg="#fff" pt="30px" px="20px" pb="10px">
          <HStack spacing={2}>
            <Box
              p="8px"
              display="flex"
              justifyContent="center"
              alignItems="center"
            >
              {type === "success" ? (
                <Image src={success} alt="Success" w="25px" />
              ) : (
                <Box
                  w="25px"
                  h="25px"
                  borderRadius="full"
                  bg="#E53E3E"
                  color="#fff"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  fontWeight="bold"
                  fontSize="16px"
                >
                  !
                </Box>
              )}
            </Box>

            <Box flex="1">
              <Text fontSize="14px" fontFamily="Open Sans" color="#000">
                {message}
              </Text>
            </Box>
          </HStack>
        </ModalBody>

        <ModalFooter position="relative" h="55px" pt="5px">
          <Button
            position="absolute"
            top="8px"
            left="50%"
            transform="translateX(-50%)"
            color="#fff"
            w="140px"
            h="32px"
            bg="#7FBD2C"
            fontSize="13px"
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
