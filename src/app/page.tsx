"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Container,
  SimpleGrid,
  Text,
  Group,
  Badge,
  Box,
  Stack,
  Loader,
  Center,
} from "@mantine/core";
import { HeroSection } from "@/components/HeroSection";
import { GiftCard } from "@/components/GiftCard";
import type { Gift } from "@/components/GiftCard";
import { apiUrl } from "@/lib/api";
import type { SiteTheme } from "@/lib/settings";

export default function Home() {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTheme, setActiveTheme] = useState<SiteTheme>("spiderman");

  const applyTheme = useCallback((theme: SiteTheme) => {
    setActiveTheme(theme);
    const isNavidad = theme === "navidad";
    document.body.classList.toggle("theme-navidad", isNavidad);
    document.body.classList.toggle("theme-spiderman", !isNavidad);
    document.documentElement.setAttribute(
      "data-mantine-color-scheme",
      isNavidad ? "light" : "dark"
    );
  }, []);

  const fetchGifts = useCallback(async () => {
    try {
      const res = await fetch(apiUrl("/api/gifts"));
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.gifts;
      if (Array.isArray(list)) {
        setGifts(list);
      }
      const theme = (Array.isArray(data) ? null : data.activeTheme) as SiteTheme | null;
      if (theme === "navidad" || theme === "spiderman") {
        applyTheme(theme);
      }
    } catch {
      console.error("Error fetching gifts");
    } finally {
      setLoading(false);
    }
  }, [applyTheme]);

  useEffect(() => {
    fetchGifts();
  }, [fetchGifts]);

  const available = gifts.filter((g) => !g.reserved).length;
  const reserved = gifts.filter((g) => g.reserved).length;

  return (
    <Box
      className={activeTheme === "navidad" ? "xmas-pattern" : "web-pattern"}
      style={{ position: "relative", zIndex: 1 }}
    >
      <HeroSection theme={activeTheme} />

      <Container size="xl" py={50}>
        <Stack gap="xl">
          <Group justify="center" gap="md">
            <Badge
              size="xl"
              variant="gradient"
              gradient={
                activeTheme === "navidad"
                  ? { from: "#1a7f4b", to: "#0d5c34" }
                  : { from: "#e60000", to: "#cc0000" }
              }
              style={{
                fontFamily: "'Bangers', sans-serif",
                letterSpacing: "1px",
                padding: "12px 24px",
              }}
            >
              {activeTheme === "navidad" ? "🎁" : "🎯"} Disponibles: {available}
            </Badge>
            <Badge
              size="xl"
              variant="light"
              color={activeTheme === "navidad" ? "red" : "gray"}
              style={{
                fontFamily: "'Bangers', sans-serif",
                letterSpacing: "1px",
                padding: "12px 24px",
              }}
            >
              {activeTheme === "navidad" ? "🎅" : "🕸️"} Reservados: {reserved}
            </Badge>
          </Group>

          {loading ? (
            <Center py={80}>
              <Stack align="center" gap="md">
                <Loader color={activeTheme === "navidad" ? "green" : "red"} size="xl" />
                <Text
                  c="dimmed"
                  style={{
                    fontFamily: "'Bangers', sans-serif",
                    letterSpacing: "1px",
                  }}
                >
                  Cargando regalos...
                </Text>
              </Stack>
            </Center>
          ) : gifts.length === 0 ? (
            <Center py={80}>
              <Stack align="center" gap="md">
                <Text size="4rem">{activeTheme === "navidad" ? "🎄" : "🕸️"}</Text>
                <Text
                  size="xl"
                  c="dimmed"
                  ta="center"
                  style={{
                    fontFamily: "'Bangers', sans-serif",
                    letterSpacing: "1px",
                  }}
                >
                  Aún no hay regalos... ¡Pronto aparecerán!
                </Text>
              </Stack>
            </Center>
          ) : (
            <SimpleGrid
              cols={{ base: 1, sm: 2, lg: 3, xl: 4 }}
              spacing="xl"
              verticalSpacing="xl"
            >
              {gifts.map((gift) => (
                <GiftCard key={gift.id} gift={gift} theme={activeTheme} onReserved={fetchGifts} />
              ))}
            </SimpleGrid>
          )}

          <Box
            py={40}
            ta="center"
            style={{
              borderTop:
                activeTheme === "navidad"
                  ? "1px solid rgba(26, 127, 75, 0.25)"
                  : "1px solid rgba(230, 0, 0, 0.15)",
              marginTop: 40,
            }}
          >
            <Text
              size="lg"
              c={activeTheme === "navidad" ? "dark" : "dimmed"}
              style={{ fontFamily: "'Segoe UI', sans-serif" }}
            >
              {activeTheme === "navidad" ? (
                <>
                  Hecho con 🎄 y mucho{" "}
                  <Text
                    component="span"
                    fw={700}
                    style={{ fontFamily: "'Bangers', sans-serif", color: "#c41e3a" }}
                  >
                    espíritu navideño
                  </Text>
                </>
              ) : (
                <>
                  Hecho con 🕷️ y mucho{" "}
                  <Text
                    component="span"
                    c="red"
                    fw={700}
                    style={{ fontFamily: "'Bangers', sans-serif" }}
                  >
                    Spider-Love
                  </Text>
                </>
              )}
            </Text>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
