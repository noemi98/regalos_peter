"use client";

import { useState } from "react";
import {
  Card,
  Image,
  Text,
  Badge,
  Button,
  Group,
  Stack,
  Tooltip,
  Modal,
  TextInput,
  Box,
  Divider,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { apiUrl } from "@/lib/api";
import type { SiteTheme } from "@/lib/settings";

export interface GiftImage {
  id: number;
  url: string;
}

export interface GiftLink {
  id: number;
  label: string;
  url: string;
}

export interface Gift {
  id: number;
  name: string;
  description: string;
  price: number;
  images: GiftImage[];
  links: GiftLink[];
  reserved: boolean;
  reserved_by: string | null;
}

interface GiftCardProps {
  gift: Gift;
  onReserved: () => void;
  theme?: SiteTheme;
}

export function GiftCard({ gift, onReserved, theme = "spiderman" }: GiftCardProps) {
  const isNavidad = theme === "navidad";
  const [detailOpened, { open: openDetail, close: closeDetail }] =
    useDisclosure(false);
  const [reserveOpened, { open: openReserve, close: closeReserve }] =
    useDisclosure(false);
  const nameCount = Math.max(gift.images.length, 1);
  const [names, setNames] = useState<string[]>(Array(nameCount).fill(""));
  const [reserving, setReserving] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  const coverImage = gift.images[0]?.url || "";
  const hasMultipleImages = gift.images.length > 1;

  const updateName = (index: number, value: string) => {
    const updated = [...names];
    updated[index] = value;
    setNames(updated);
  };

  const handleReserve = async () => {
    const emptyIndex = names.findIndex((n) => !n.trim());
    if (emptyIndex !== -1) {
      notifications.show({
        title: "¡Hey!",
        message: nameCount > 1
          ? `Falta el nombre ${emptyIndex + 1}, héroe 🕷️`
          : "Necesitas escribir tu nombre, héroe 🕷️",
        color: "red",
      });
      return;
    }

    const reservedBy = names.map((n) => n.trim()).join(", ");

    setReserving(true);
    try {
      const res = await fetch(apiUrl(`/api/gifts/${gift.id}/reserve`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reserved_by: reservedBy }),
      });
      const data = await res.json();

      if (!res.ok) {
        notifications.show({ title: "Error", message: data.error, color: "red" });
        return;
      }

      notifications.show({
        title: "¡Regalo reservado!",
        message: `Gracias ${reservedBy}, su sentido arácnido no falla 🕸️`,
        color: "green",
      });
      closeReserve();
      closeDetail();
      setNames(Array(nameCount).fill(""));
      onReserved();
    } catch {
      notifications.show({ title: "Error", message: "No se pudo reservar el regalo", color: "red" });
    } finally {
      setReserving(false);
    }
  };

  return (
    <>
      <Card
        shadow="lg"
        padding="lg"
        radius="md"
        withBorder
        style={{
          backgroundColor: isNavidad ? "rgba(255, 255, 255, 0.92)" : "rgba(20, 20, 30, 0.85)",
          borderColor: gift.reserved
            ? "rgba(120, 120, 120, 0.35)"
            : isNavidad
              ? "rgba(26, 127, 75, 0.45)"
              : "rgba(230, 0, 0, 0.3)",
          backdropFilter: "blur(10px)",
          transition: "all 0.3s ease",
          opacity: gift.reserved ? 0.65 : 1,
        }}
        onMouseEnter={(e) => {
          if (!gift.reserved) {
            e.currentTarget.style.transform = "translateY(-8px) scale(1.02)";
            e.currentTarget.style.borderColor = isNavidad
              ? "rgba(196, 30, 58, 0.55)"
              : "rgba(230, 0, 0, 0.6)";
            e.currentTarget.style.boxShadow = "0 20px 60px rgba(230, 0, 0, 0.2), 0 0 30px rgba(0, 61, 165, 0.1)";
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "translateY(0) scale(1)";
          e.currentTarget.style.borderColor = gift.reserved
            ? "rgba(120, 120, 120, 0.35)"
            : isNavidad
              ? "rgba(26, 127, 75, 0.45)"
              : "rgba(230, 0, 0, 0.3)";
          e.currentTarget.style.boxShadow = "none";
        }}
      >
        <Card.Section
          pos="relative"
          style={{ cursor: "pointer", height: 220, overflow: "hidden" }}
          onClick={() => { setActiveImage(0); openDetail(); }}
        >
          {gift.images.length <= 1 ? (
            <Image
              src={coverImage}
              height={220}
              alt={gift.name}
              fallbackSrc="https://placehold.co/400x220/1a1a2e/e60000?text=🕷️"
              style={{ filter: gift.reserved ? "grayscale(80%)" : "none" }}
            />
          ) : gift.images.length === 2 ? (
            <Box style={{ display: "flex", height: 220, gap: 2 }}>
              {gift.images.slice(0, 2).map((img, idx) => (
                <Box key={img.id} style={{ flex: 1, overflow: "hidden" }}>
                  <Image
                    src={img.url} alt={`${gift.name} ${idx + 1}`} h={220}
                    style={{ objectFit: "cover", filter: gift.reserved ? "grayscale(80%)" : "none" }}
                  />
                </Box>
              ))}
            </Box>
          ) : gift.images.length === 3 ? (
            <Box style={{ display: "flex", height: 220, gap: 2 }}>
              <Box style={{ flex: 1, overflow: "hidden" }}>
                <Image
                  src={gift.images[0].url} alt={`${gift.name} 1`} h={220}
                  style={{ objectFit: "cover", filter: gift.reserved ? "grayscale(80%)" : "none" }}
                />
              </Box>
              <Box style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                {gift.images.slice(1, 3).map((img, idx) => (
                  <Box key={img.id} style={{ flex: 1, overflow: "hidden" }}>
                    <Image
                      src={img.url} alt={`${gift.name} ${idx + 2}`} h={109}
                      style={{ objectFit: "cover", filter: gift.reserved ? "grayscale(80%)" : "none" }}
                    />
                  </Box>
                ))}
              </Box>
            </Box>
          ) : (
            <Box style={{ display: "flex", height: 220, gap: 2 }}>
              <Box style={{ flex: 1, overflow: "hidden" }}>
                <Image
                  src={gift.images[0].url} alt={`${gift.name} 1`} h={220}
                  style={{ objectFit: "cover", filter: gift.reserved ? "grayscale(80%)" : "none" }}
                />
              </Box>
              <Box style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                <Box style={{ flex: 1, overflow: "hidden" }}>
                  <Image
                    src={gift.images[1].url} alt={`${gift.name} 2`} h={109}
                    style={{ objectFit: "cover", filter: gift.reserved ? "grayscale(80%)" : "none" }}
                  />
                </Box>
                <Box pos="relative" style={{ flex: 1, overflow: "hidden" }}>
                  <Image
                    src={gift.images[2].url} alt={`${gift.name} 3`} h={109}
                    style={{ objectFit: "cover", filter: gift.reserved ? "grayscale(80%) brightness(0.5)" : "brightness(0.5)" }}
                  />
                  <Text
                    fw={700} size="lg"
                    style={{
                      position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
                      color: "#fff", fontFamily: "'Bangers', sans-serif", letterSpacing: "1px",
                    }}
                  >
                    +{gift.images.length - 2}
                  </Text>
                </Box>
              </Box>
            </Box>
          )}
          <Badge
            size="lg"
            variant="filled"
            color={gift.reserved ? "gray" : "red"}
            style={{
              position: "absolute", top: 12, right: 12,
              fontFamily: "'Bangers', sans-serif", letterSpacing: "1px", fontSize: "0.85rem",
            }}
          >
            {gift.reserved ? "🕸️ Reservado" : "✨ Disponible"}
          </Badge>
        </Card.Section>

        <Stack gap="sm" mt="md">
          <Text
            fw={700} size="xl"
            style={{
              fontFamily: "'Bangers', sans-serif", letterSpacing: "1.5px",
              color: gift.reserved ? "#888" : "#ff4d4d", lineHeight: 1.2, cursor: "pointer",
            }}
            onClick={() => { setActiveImage(0); openDetail(); }}
          >
            {gift.name}
          </Text>

          <Text size="sm" c="dimmed" lineClamp={2} style={{ lineHeight: 1.6 }}>
            {gift.description}
          </Text>

          <Group justify="space-between" align="center" mt="auto">
            <Text
              size="xl" fw={900}
              style={{ fontFamily: "'Bangers', sans-serif", color: gift.reserved ? "#666" : "#003da5", letterSpacing: "1px" }}
            >
              S/ {gift.price.toFixed(2)}
            </Text>
          </Group>

          {gift.reserved ? (
            <Stack gap="xs">
              {gift.links.length > 0 && (
                <Button
                  component="a"
                  href={gift.links[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="light"
                  color="blue"
                  radius="xl"
                  fullWidth
                  style={{ fontFamily: "'Bangers', sans-serif", letterSpacing: "1px" }}
                >
                  {gift.links[0].label || "Ver enlace"} 🔗
                </Button>
              )}
              <Tooltip label="Este regalo ya fue apartado" withArrow>
                <Button variant="light" color="gray" radius="xl" fullWidth disabled
                  style={{ fontFamily: "'Bangers', sans-serif", letterSpacing: "1px" }}
                >
                  Reservado 🕸️
                </Button>
              </Tooltip>
            </Stack>
          ) : (
            <Group gap="xs" grow>
              {gift.links.length > 0 && (
                <Button
                  component="a"
                  href={gift.links[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="light"
                  color="blue"
                  radius="xl"
                  style={{ fontFamily: "'Bangers', sans-serif", letterSpacing: "1px" }}
                >
                  {gift.links[0].label || "Ver enlace"} 🔗
                </Button>
              )}
              <Button
                onClick={openReserve}
                variant="gradient"
                gradient={{ from: "#e60000", to: "#cc0000", deg: 135 }}
                radius="xl"
                style={{ fontFamily: "'Bangers', sans-serif", letterSpacing: "1px", boxShadow: "0 4px 15px rgba(230, 0, 0, 0.3)" }}
              >
                Reservar 🎁
              </Button>
            </Group>
          )}
        </Stack>
      </Card>

      {/* Modal de detalle con galería */}
      <Modal
        opened={detailOpened}
        onClose={closeDetail}
        size="xl"
        centered
        radius="lg"
        padding={0}
        withCloseButton={false}
        styles={{
          content: { backgroundColor: "#111120", border: "2px solid rgba(230, 0, 0, 0.25)", overflow: "auto", maxHeight: "90vh" },
          body: { padding: 0 },
        }}
      >
        <Box pos="relative">
          <Image
            src={gift.images[activeImage]?.url || ""}
            alt={gift.name}
            h={400}
            fallbackSrc="https://placehold.co/900x400/1a1a2e/e60000?text=🕷️+Regalo"
            style={{ filter: gift.reserved ? "grayscale(60%)" : "none", objectFit: "cover" }}
          />
          <Box style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 120, background: "linear-gradient(to top, #111120 0%, transparent 100%)", pointerEvents: "none" }} />
          <Badge
            size="xl" variant="filled" color={gift.reserved ? "gray" : "red"}
            style={{ position: "absolute", top: 20, right: 20, fontFamily: "'Bangers', sans-serif", letterSpacing: "1.5px", fontSize: "1rem", padding: "12px 20px", boxShadow: "0 4px 20px rgba(0,0,0,0.5)" }}
          >
            {gift.reserved ? "🕸️ Reservado" : "✨ Disponible"}
          </Badge>
          <Button
            variant="filled" color="dark" onClick={closeDetail}
            style={{ position: "absolute", top: 16, left: 16, borderRadius: "50%", width: 40, height: 40, padding: 0, minWidth: 40, backgroundColor: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.15)", fontSize: "1.1rem" }}
          >
            ✕
          </Button>

          {/* Flechas de navegación */}
          {hasMultipleImages && (
            <>
              <Button
                variant="filled" color="dark"
                onClick={(e) => { e.stopPropagation(); setActiveImage((prev) => (prev === 0 ? gift.images.length - 1 : prev - 1)); }}
                style={{ position: "absolute", top: "50%", left: 12, transform: "translateY(-50%)", borderRadius: "50%", width: 44, height: 44, padding: 0, minWidth: 44, backgroundColor: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.15)", fontSize: "1.3rem" }}
              >
                ‹
              </Button>
              <Button
                variant="filled" color="dark"
                onClick={(e) => { e.stopPropagation(); setActiveImage((prev) => (prev === gift.images.length - 1 ? 0 : prev + 1)); }}
                style={{ position: "absolute", top: "50%", right: 12, transform: "translateY(-50%)", borderRadius: "50%", width: 44, height: 44, padding: 0, minWidth: 44, backgroundColor: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.15)", fontSize: "1.3rem" }}
              >
                ›
              </Button>
            </>
          )}
        </Box>

        {/* Thumbnails */}
        {hasMultipleImages && (
          <Group gap={8} justify="center" py="sm" px="xl" style={{ backgroundColor: "rgba(10,10,20,0.5)" }}>
            {gift.images.map((img, idx) => (
              <Box
                key={img.id}
                onClick={() => setActiveImage(idx)}
                style={{
                  width: 60, height: 60, borderRadius: 8, overflow: "hidden", cursor: "pointer",
                  border: idx === activeImage ? "2px solid #e60000" : "2px solid transparent",
                  opacity: idx === activeImage ? 1 : 0.5,
                  transition: "all 0.2s ease",
                }}
              >
                <Image src={img.url} alt={`${gift.name} ${idx + 1}`} w={60} h={60} style={{ objectFit: "cover" }} />
              </Box>
            ))}
          </Group>
        )}

        <Box px="xl" pb="xl" pt="sm">
          <Stack gap="lg">
            <Group justify="space-between" align="flex-start">
              <Box style={{ flex: 1 }}>
                <Text
                  fw={700}
                  style={{ fontFamily: "'Bangers', sans-serif", letterSpacing: "3px", color: gift.reserved ? "#888" : "#ff4d4d", lineHeight: 1.2, fontSize: "clamp(1.8rem, 4vw, 2.5rem)" }}
                >
                  {gift.name}
                </Text>
              </Box>
              <Text
                fw={900}
                style={{ fontFamily: "'Bangers', sans-serif", color: gift.reserved ? "#555" : "#4d9aff", letterSpacing: "1px", fontSize: "clamp(1.5rem, 3vw, 2rem)", whiteSpace: "nowrap" }}
              >
                S/ {gift.price.toFixed(2)}
              </Text>
            </Group>

            <Divider color="rgba(230, 0, 0, 0.15)" />

            <Text size="lg" c="dimmed" style={{ lineHeight: 1.9, fontFamily: "'Segoe UI', sans-serif" }}>
              {gift.description || "Sin descripción disponible."}
            </Text>

            {/* Links de compra */}
            {gift.links.length > 0 && (
              <>
                <Divider
                  label={<Text size="sm" fw={600} c="dimmed">🔗 Dónde comprar</Text>}
                  labelPosition="left"
                  color="rgba(230, 0, 0, 0.15)"
                />
                <Group gap="sm" wrap="wrap">
                  {gift.links.map((link) => (
                    <Button
                      key={link.id}
                      component="a"
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="light"
                      color="blue"
                      radius="xl"
                      size="md"
                      style={{ fontFamily: "'Bangers', sans-serif", letterSpacing: "1px" }}
                    >
                      {link.label || "Ver tienda"} 🔗
                    </Button>
                  ))}
                </Group>
              </>
            )}

            <Divider color="rgba(230, 0, 0, 0.15)" />

            {gift.reserved ? (
              <Button variant="light" color="gray" radius="xl" size="lg" fullWidth disabled
                style={{ fontFamily: "'Bangers', sans-serif", letterSpacing: "1px" }}
              >
                Este regalo ya fue reservado 🕸️
              </Button>
            ) : (
              <Button
                onClick={() => { closeDetail(); setTimeout(() => openReserve(), 200); }}
                variant="gradient"
                gradient={{ from: "#e60000", to: "#cc0000", deg: 135 }}
                radius="xl" size="lg" fullWidth
                style={{ fontFamily: "'Bangers', sans-serif", letterSpacing: "1.5px", boxShadow: "0 4px 20px rgba(230, 0, 0, 0.4)" }}
              >
                ¡Reservar este regalo! 🎁
              </Button>
            )}
          </Stack>
        </Box>
      </Modal>

      {/* Modal de reserva */}
      <Modal
        opened={reserveOpened}
        onClose={closeReserve}
        title={
          <Text fw={700} size="xl" style={{ fontFamily: "Arial, Helvetica, sans-serif", color: "#ff4d4d" }}>
            Reservar: {gift.name} 🕷️
          </Text>
        }
        centered radius="md"
        styles={{
          content: { backgroundColor: "rgba(20, 20, 30, 0.95)", border: "1px solid rgba(230, 0, 0, 0.3)" },
          header: { backgroundColor: "rgba(20, 20, 30, 0.95)" },
        }}
      >
        <Stack gap="md" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
          <Text size="md" c="dimmed" style={{ fontFamily: "inherit", fontSize: "1rem" }}>
            {nameCount > 1
              ? `Este regalo tiene ${nameCount} productos. Ingresa un nombre por cada uno para que Peter sepa quién le regala cada cosa.`
              : "¡Genial! Vas a reservar este regalo. Escribe tu nombre para que Peter sepa quién se lo da."}
          </Text>
          {names.map((val, idx) => (
            <TextInput
              key={idx}
              label={nameCount > 1 ? `Nombre ${idx + 1}` : "Tu nombre"}
              placeholder="Ej: Peter"
              value={val}
              onChange={(e) => updateName(idx, e.currentTarget.value)}
              required
              size="md"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleReserve();
              }}
              styles={{
                label: { fontFamily: "Arial, Helvetica, sans-serif", fontSize: "1rem" },
                input: { backgroundColor: "rgba(30, 30, 40, 0.8)", borderColor: "rgba(230, 0, 0, 0.2)", fontFamily: "Arial, Helvetica, sans-serif", fontSize: "1rem" },
              }}
            />
          ))}
          <Group justify="flex-end" mt="sm">
            <Button variant="subtle" color="gray" onClick={closeReserve} size="md" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
              Cancelar
            </Button>
            <Button
              onClick={handleReserve} loading={reserving}
              variant="gradient" gradient={{ from: "#e60000", to: "#cc0000" }} size="md"
              style={{ fontFamily: "Arial, Helvetica, sans-serif", letterSpacing: "0.5px" }}
            >
              Confirmar Reserva 🕸️
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
