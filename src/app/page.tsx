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

export default function Home() {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchGifts = useCallback(async () => {
    try {
      const res = await fetch(apiUrl("/api/gifts"));
      const data = await res.json();
      if (Array.isArray(data)) {
        setGifts(data);
      }
    } catch {
      console.error("Error fetching gifts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGifts();
  }, [fetchGifts]);

  const available = gifts.filter((g) => !g.reserved).length;
  const reserved = gifts.filter((g) => g.reserved).length;

  return (
    <Box className="web-pattern" style={{ position: "relative", zIndex: 1 }}>
      <HeroSection />

      <Container size="xl" py={50}>
        <Stack gap="xl">
          <Group justify="center" gap="md">
            <Badge
              size="xl"
              variant="gradient"
              gradient={{ from: "#e60000", to: "#cc0000" }}
              style={{
                fontFamily: "'Bangers', sans-serif",
                letterSpacing: "1px",
                padding: "12px 24px",
              }}
            >
              🎯 Disponibles: {available}
            </Badge>
            <Badge
              size="xl"
              variant="light"
              color="gray"
              style={{
                fontFamily: "'Bangers', sans-serif",
                letterSpacing: "1px",
                padding: "12px 24px",
              }}
            >
              🕸️ Reservados: {reserved}
            </Badge>
          </Group>

          {loading ? (
            <Center py={80}>
              <Stack align="center" gap="md">
                <Loader color="red" size="xl" />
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
                <Text size="4rem">🕸️</Text>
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
                <GiftCard key={gift.id} gift={gift} onReserved={fetchGifts} />
              ))}
            </SimpleGrid>
          )}

          <Box
            py={40}
            ta="center"
            style={{
              borderTop: "1px solid rgba(230, 0, 0, 0.15)",
              marginTop: 40,
            }}
          >
            <Text
              size="lg"
              c="dimmed"
              style={{ fontFamily: "'Segoe UI', sans-serif" }}
            >
              Hecho con 🕷️ y mucho{" "}
              <Text
                component="span"
                c="red"
                fw={700}
                style={{ fontFamily: "'Bangers', sans-serif" }}
              >
                Spider-Love
              </Text>
            </Text>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
