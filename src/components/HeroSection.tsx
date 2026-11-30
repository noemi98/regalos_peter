"use client";

import type { CSSProperties } from "react";
import { Container, Title, Text, Stack, Box } from "@mantine/core";
import type { SiteTheme } from "@/lib/settings";

const HERO_COPY: Record<
  SiteTheme,
  { emoji: string; title: string; line1: string; line2: string; accent: string }
> = {
  spiderman: {
    emoji: "🕷️",
    title: "Regalos para Peter",
    line1: "Con un gran poder viene una gran responsabilidad...",
    line2: "¡Y la de elegir el regalo perfecto! 🎁",
    accent: "#ff4d4d",
  },
  navidad: {
    emoji: "🎄",
    title: "Regalos navideños",
    line1: "Esta Navidad, ayuda a elegir el regalo perfecto...",
    line2: "¡Felices fiestas y mucho Spider-Love! 🎅",
    accent: "#c41e3a",
  },
};

interface HeroSectionProps {
  theme?: SiteTheme;
}

export function HeroSection({ theme = "spiderman" }: HeroSectionProps) {
  const copy = HERO_COPY[theme];
  const isNavidad = theme === "navidad";

  return (
    <Box
      py={80}
      style={{
        background: isNavidad
          ? "linear-gradient(135deg, #d4edda 0%, #fff8f0 48%, #fde2e2 100%)"
          : "linear-gradient(135deg, rgba(230,0,0,0.15) 0%, rgba(13,13,13,1) 40%, rgba(0,61,165,0.15) 100%)",
        borderBottom: isNavidad
          ? "2px solid rgba(26, 127, 75, 0.35)"
          : "2px solid rgba(230, 0, 0, 0.2)",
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
          background: isNavidad
            ? "radial-gradient(circle, rgba(196,30,58,0.15) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(230,0,0,0.08) 0%, transparent 70%)",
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
          background: isNavidad
            ? "radial-gradient(circle, rgba(26,127,75,0.2) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(0,61,165,0.08) 0%, transparent 70%)",
          animation: "pulse-glow 4s ease-in-out infinite 2s",
        }}
      />

      {isNavidad && (
        <Box className="hero-float-trees" aria-hidden>
          {["12%", "28%", "72%", "88%"].map((x, i) => (
            <span
              key={x}
              className="hero-float-tree"
              style={{ "--x": x, "--delay": `${i * 0.4}s` } as CSSProperties}
            >
              🌲
            </span>
          ))}
        </Box>
      )}

      <Container size="lg" style={{ position: "relative", zIndex: 1 }}>
        <Stack align="center" gap="lg">
          <Text
            size="5rem"
            style={{
              lineHeight: 1,
              animation: isNavidad ? "tree-sway 3s ease-in-out infinite" : "web-swing 3s ease-in-out infinite",
            }}
          >
            {copy.emoji}
          </Text>

          <Title
            order={1}
            ta="center"
            style={
              isNavidad
                ? {
                    fontFamily: "'Bangers', sans-serif",
                    fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
                    letterSpacing: "4px",
                    display: "inline-block",
                    backgroundImage: "linear-gradient(90deg, #1a7f4b 0%, #c41e3a 100%)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    color: "transparent",
                    WebkitTextFillColor: "transparent",
                  }
                : {
                    fontFamily: "'Bangers', sans-serif",
                    fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
                    letterSpacing: "4px",
                    display: "inline-block",
                    backgroundImage: "linear-gradient(135deg, #ff4d4d 0%, #ffffff 50%, #003da5 100%)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    color: "transparent",
                    WebkitTextFillColor: "transparent",
                    filter: "drop-shadow(0 0 30px rgba(230, 0, 0, 0.3))",
                  }
            }
          >
            {copy.title}
          </Title>

          <Text
            size="xl"
            c={isNavidad ? "dark" : "dimmed"}
            ta="center"
            maw={600}
            style={{
              fontFamily: "'Segoe UI', sans-serif",
              lineHeight: 1.8,
              opacity: isNavidad ? 0.85 : 1,
            }}
          >
            {copy.line1}
            <br />
            <Text
              component="span"
              fw={700}
              style={{
                fontFamily: "'Bangers', sans-serif",
                letterSpacing: "1px",
                color: copy.accent,
              }}
            >
              {copy.line2}
            </Text>
          </Text>

          <Box
            w={100}
            h={3}
            style={{
              background: isNavidad
                ? "linear-gradient(90deg, #1a7f4b, #c41e3a)"
                : "linear-gradient(90deg, #e60000, #003da5)",
              borderRadius: 2,
            }}
          />
        </Stack>
      </Container>
    </Box>
  );
}