import { Box } from "@mantine/core";

export const DevelopmentRibbon = () => {
  return (
    <Box
      pos="fixed"
      top={0}
      right={0}
      w={150}
      h={150}
      style={{ zIndex: 9999, overflow: "hidden", pointerEvents: "none" }}
    >
      <Box
        pos="absolute"
        top={40}
        right={-40}
        w={200}
        bg="orange"
        c="white"
        fz={14}
        fw={700}
        lh="26px"
        ta="center"
        style={{
          transform: "rotate(45deg)",
          boxShadow: "var(--mantine-shadow-sm)",
        }}
      >
        development
      </Box>
    </Box>
  );
};
