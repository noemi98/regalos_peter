"use client";

import { Container, Title, Text, Stack, Box } from "@mantine/core";

export function HeroSection() {
  return (
    <Box
      py={80}
      style={{
        background:
          "linear-gradient(135deg, rgba(230,0,0,0.15) 0%, rgba(13,13,13,1) 40%, rgba(0,61,165,0.15) 100%)",
        borderBottom: "2px solid rgba(230, 0, 0, 0.2)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Box
        style={{
          position: "absolute",
          top: -100,
          right: -100,
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(230,0,0,0.08) 0%, transparent 70%)",
          animation: "pulse-glow 4s ease-in-out infinite",
        }}
      />
      <Box
        style={{
          position: "absolute",
          bottom: -80,
          left: -80,
          width: 300,
          height: 300,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(0,61,165,0.08) 0%, transparent 70%)",
          animation: "pulse-glow 4s ease-in-out infinite 2s",
        }}
      />

      <Container size="lg" style={{ position: "relative", zIndex: 1 }}>
        <Stack align="center" gap="lg">
          <Text
            size="5rem"
            style={{
              lineHeight: 1,
              animation: "web-swing 3s ease-in-out infinite",
            }}
          >
            🕷️
          </Text>

          <Title
            order={1}
            ta="center"
            style={{
              fontFamily: "'Bangers', sans-serif",
              fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
              letterSpacing: "4px",
              background: "linear-gradient(135deg, #ff4d4d 0%, #ffffff 50%, #003da5 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              textShadow: "none",
              filter: "drop-shadow(0 0 30px rgba(230, 0, 0, 0.3))",
            }}
          >
            Regalos para Peter
          </Title>

          <Text
            size="xl"
            c="dimmed"
            ta="center"
            maw={600}
            style={{
              fontFamily: "'Segoe UI', sans-serif",
              lineHeight: 1.8,
            }}
          >
            Con un gran poder viene una gran responsabilidad...
            <br />
            <Text
              component="span"
              c="red"
              fw={700}
              style={{ fontFamily: "'Bangers', sans-serif", letterSpacing: "1px" }}
            >
              ¡Y la de elegir el regalo perfecto! 🎁
            </Text>
          </Text>

          <Box
            w={100}
            h={3}
            style={{
              background: "linear-gradient(90deg, #e60000, #003da5)",
              borderRadius: 2,
            }}
          />
        </Stack>
      </Container>
    </Box>
  );
}
