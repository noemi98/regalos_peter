"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Container,
  Title,
  TextInput,
  PasswordInput,
  Button,
  Stack,
  Group,
  Card,
  Text,
  Table,
  Modal,
  Textarea,
  NumberInput,
  Badge,
  Box,
  ActionIcon,
  Tooltip,
  Loader,
  Center,
  Divider,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { apiUrl } from "@/lib/api";
import type { SiteTheme } from "@/lib/settings";

interface GiftImage {
  id?: number;
  url: string;
}

interface GiftLink {
  id?: number;
  label: string;
  url: string;
}

interface Gift {
  id: number;
  name: string;
  description: string;
  price: number;
  images: GiftImage[];
  links: GiftLink[];
  reserved: boolean;
  reserved_by: string | null;
  reserved_at: string | null;
}

interface User {
  id: number;
  username: string;
}

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [gifts, setGifts] = useState<Gift[]>([]);
  const [activeTheme, setActiveTheme] = useState<SiteTheme>("spiderman");
  const [giftModalOpened, { open: openGiftModal, close: closeGiftModal }] =
    useDisclosure(false);
  const [editingGift, setEditingGift] = useState<Gift | null>(null);

  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formPrice, setFormPrice] = useState<number>(0);
  const [formImages, setFormImages] = useState<GiftImage[]>([{ url: "" }]);
  const [formLinks, setFormLinks] = useState<GiftLink[]>([
    { label: "", url: "" },
  ]);

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch(apiUrl("/api/auth/me"));
      const data = await res.json();
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch(apiUrl("/api/settings"));
      const data = await res.json();
      if (data.activeTheme === "navidad" || data.activeTheme === "spiderman") {
        setActiveTheme(data.activeTheme);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const fetchGifts = useCallback(async () => {
    try {
      const res = await fetch(apiUrl("/api/gifts"));
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.gifts;
      setGifts(Array.isArray(list) ? list : []);
      if (!Array.isArray(data) && (data.activeTheme === "navidad" || data.activeTheme === "spiderman")) {
        setActiveTheme(data.activeTheme);
      }
    } catch {
      notifications.show({
        title: "Error",
        message: "No se pudieron cargar los regalos",
        color: "red",
      });
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (user) {
      fetchSettings();
      fetchGifts();
    }
  }, [user, fetchGifts, fetchSettings]);

  const handleToggleTheme = async () => {
    const next: SiteTheme = activeTheme === "navidad" ? "spiderman" : "navidad";
    const label = next === "navidad" ? "Navidad" : "Spider-Man";
    if (!confirm(`¿Cambiar la temática a ${label}? Solo se verán los regalos de esa temática.`)) {
      return;
    }
    try {
      const res = await fetch(apiUrl("/api/settings"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activeTheme: next }),
      });
      const data = await res.json();
      if (!res.ok) {
        notifications.show({ title: "Error", message: data.error || "No se pudo cambiar", color: "red" });
        return;
      }
      setActiveTheme(data.activeTheme);
      notifications.show({
        title: "Temática actualizada",
        message: next === "navidad" ? "Modo Navidad 🎄" : "Modo Spider-Man 🕷️",
        color: "green",
      });
      fetchGifts();
    } catch {
      notifications.show({ title: "Error", message: "Error de conexión", color: "red" });
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const res = await fetch(apiUrl("/api/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        notifications.show({ title: "Error", message: data.error, color: "red" });
        return;
      }
      setUser(data.user);
      notifications.show({
        title: "Bienvenido",
        message: `Hola ${data.user.username} 🕷️`,
        color: "green",
      });
    } catch {
      notifications.show({ title: "Error", message: "Error de conexión", color: "red" });
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch(apiUrl("/api/auth/logout"), { method: "POST" });
    setUser(null);
    setGifts([]);
  };

  const resetForm = () => {
    setFormName("");
    setFormDescription("");
    setFormPrice(0);
    setFormImages([{ url: "" }]);
    setFormLinks([{ label: "", url: "" }]);
  };

  const openNewGift = () => {
    setEditingGift(null);
    resetForm();
    openGiftModal();
  };

  const openEditGift = (gift: Gift) => {
    setEditingGift(gift);
    setFormName(gift.name);
    setFormDescription(gift.description);
    setFormPrice(gift.price);
    setFormImages(
      gift.images.length > 0
        ? gift.images.map((i) => ({ url: i.url }))
        : [{ url: "" }]
    );
    setFormLinks(
      gift.links.length > 0
        ? gift.links.map((l) => ({ label: l.label, url: l.url }))
        : [{ label: "", url: "" }]
    );
    openGiftModal();
  };

  const handleSaveGift = async () => {
    if (!formName.trim()) {
      notifications.show({ title: "Error", message: "El nombre es requerido", color: "red" });
      return;
    }

    const payload = {
      name: formName,
      description: formDescription,
      price: formPrice,
      images: formImages.filter((i) => i.url.trim()),
      links: formLinks.filter((l) => l.url.trim()),
    };

    try {
      const url = editingGift ? apiUrl(`/api/gifts/${editingGift.id}`) : apiUrl("/api/gifts");
      const method = editingGift ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      notifications.show({
        title: "Éxito",
        message: editingGift ? "Regalo actualizado 🎁" : "Regalo creado 🎁",
        color: "green",
      });
      closeGiftModal();
      fetchGifts();
    } catch (error) {
      notifications.show({
        title: "Error",
        message: error instanceof Error ? error.message : "Error al guardar",
        color: "red",
      });
    }
  };

  const handleDeleteGift = async (id: number) => {
    if (!confirm("¿Estás seguro de eliminar este regalo?")) return;
    try {
      const res = await fetch(apiUrl(`/api/gifts/${id}`), { method: "DELETE" });
      if (!res.ok) throw new Error();
      notifications.show({ title: "Eliminado", message: "Regalo eliminado correctamente", color: "orange" });
      fetchGifts();
    } catch {
      notifications.show({ title: "Error", message: "Error al eliminar", color: "red" });
    }
  };

  const handleUnreserve = async (id: number) => {
    if (!confirm("¿Cancelar la reserva de este regalo?")) return;
    try {
      const res = await fetch(apiUrl(`/api/gifts/${id}/unreserve`), { method: "POST" });
      if (!res.ok) throw new Error();
      notifications.show({ title: "Reserva cancelada", message: "El regalo está disponible de nuevo", color: "blue" });
      fetchGifts();
    } catch {
      notifications.show({ title: "Error", message: "Error al cancelar reserva", color: "red" });
    }
  };

  // Helpers para campos dinámicos
  const updateImage = (index: number, url: string) => {
    const updated = [...formImages];
    updated[index] = { url };
    setFormImages(updated);
  };
  const addImage = () => setFormImages([...formImages, { url: "" }]);
  const removeImage = (index: number) => {
    if (formImages.length <= 1) return;
    setFormImages(formImages.filter((_, i) => i !== index));
  };

  const updateLink = (index: number, field: "label" | "url", value: string) => {
    const updated = [...formLinks];
    updated[index] = { ...updated[index], [field]: value };
    setFormLinks(updated);
  };
  const addLink = () => setFormLinks([...formLinks, { label: "", url: "" }]);
  const removeLink = (index: number) => {
    if (formLinks.length <= 1) return;
    setFormLinks(formLinks.filter((_, i) => i !== index));
  };

  const inputStyles = {
    label: { fontFamily: "Arial, Helvetica, sans-serif" },
    input: {
      backgroundColor: "rgba(30, 30, 40, 0.8)",
      borderColor: "rgba(230, 0, 0, 0.2)",
      fontFamily: "Arial, Helvetica, sans-serif",
    },
  };

  if (loading) {
    return (
      <Center h="100vh">
        <Loader color="red" size="xl" />
      </Center>
    );
  }

  if (!user) {
    return (
      <Box
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, rgba(230,0,0,0.1) 0%, #0d0d0d 50%, rgba(0,61,165,0.1) 100%)",
        }}
      >
        <Container size={420}>
          <Card
            shadow="xl"
            p="xl"
            radius="md"
            withBorder
            style={{
              backgroundColor: "rgba(20, 20, 30, 0.9)",
              borderColor: "rgba(230, 0, 0, 0.3)",
            }}
          >
            <form onSubmit={handleLogin}>
              <Stack gap="lg">
                <Text ta="center" size="3rem" style={{ lineHeight: 1 }}>🕷️</Text>
                <Title
                  order={2}
                  ta="center"
                  style={{ fontFamily: "'Bangers', sans-serif", letterSpacing: "2px", color: "#ff4d4d" }}
                >
                  Panel de Administración
                </Title>
                <Text c="dimmed" ta="center" size="sm">Solo personal autorizado de la Daily Bugle</Text>
                <TextInput
                  label="Usuario"
                  placeholder="Tu nombre de usuario"
                  value={username}
                  onChange={(e) => setUsername(e.currentTarget.value)}
                  required
                  styles={inputStyles}
                />
                <PasswordInput
                  label="Contraseña"
                  placeholder="Tu contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.currentTarget.value)}
                  required
                  styles={inputStyles}
                />
                <Button
                  type="submit"
                  fullWidth
                  loading={loginLoading}
                  variant="gradient"
                  gradient={{ from: "#e60000", to: "#cc0000" }}
                  style={{ fontFamily: "'Bangers', sans-serif", letterSpacing: "1px" }}
                >
                  Iniciar Sesión 🕸️
                </Button>
              </Stack>
            </form>
          </Card>
        </Container>
      </Box>
    );
  }

  return (
    <Box className="web-pattern" style={{ minHeight: "100vh", position: "relative", zIndex: 1 }}>
      <Box py="md" px="lg" style={{ background: "rgba(20, 20, 30, 0.9)", borderBottom: "2px solid rgba(230, 0, 0, 0.3)" }}>
        <Group justify="space-between">
          <Group gap="sm">
            <Text size="xl">🕷️</Text>
            <Title order={3} style={{ fontFamily: "'Bangers', sans-serif", letterSpacing: "2px", color: "#ff4d4d" }}>
              Admin Panel
            </Title>
          </Group>
          <Group gap="sm">
            <Button variant="light" color={activeTheme === "navidad" ? "green" : "red"} onClick={handleToggleTheme} size="sm">
              {activeTheme === "navidad" ? "🕷️ Volver Spider-Man" : "🎄 Activar Navidad"}
            </Button>
            <Badge color="blue" variant="light" size="lg">{user.username}</Badge>
            <Button variant="subtle" color="gray" onClick={handleLogout} size="sm">Salir</Button>
          </Group>
        </Group>
      </Box>

      <Container size="xl" py="xl">
        <Stack gap="xl">
          <Group justify="space-between">
            <Group gap="md">
              <Badge size="xl" color="red" variant="filled">Total: {gifts.length}</Badge>
              <Badge size="xl" color="green" variant="light">Disponibles: {gifts.filter((g) => !g.reserved).length}</Badge>
              <Badge size="xl" color="gray" variant="light">Reservados: {gifts.filter((g) => g.reserved).length}</Badge>
            </Group>
            <Group gap="sm">
              <Button
                variant="light"
                color={activeTheme === "navidad" ? "green" : "teal"}
                onClick={handleToggleTheme}
                style={{ fontFamily: "'Bangers', sans-serif", letterSpacing: "1px" }}
              >
                {activeTheme === "navidad" ? "🕷️ Spider-Man" : "🎄 Navidad"}
              </Button>
              <Button
                onClick={openNewGift}
                variant="gradient"
                gradient={{ from: "#e60000", to: "#cc0000" }}
                style={{ fontFamily: "'Bangers', sans-serif", letterSpacing: "1px" }}
              >
                + Nuevo Regalo
              </Button>
            </Group>
          </Group>

          <Card
            withBorder
            radius="md"
            style={{ backgroundColor: "rgba(20, 20, 30, 0.85)", borderColor: "rgba(230, 0, 0, 0.2)", overflow: "auto" }}
          >
            <Table
              highlightOnHover
              striped
              styles={{ th: { fontFamily: "'Bangers', sans-serif", letterSpacing: "1px", color: "#ff4d4d" } }}
            >
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Nombre</Table.Th>
                  <Table.Th>Precio</Table.Th>
                  <Table.Th>Fotos</Table.Th>
                  <Table.Th>Links</Table.Th>
                  <Table.Th>Estado</Table.Th>
                  <Table.Th>Reservado por</Table.Th>
                  <Table.Th ta="right">Acciones</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {gifts.map((gift) => (
                  <Table.Tr key={gift.id}>
                    <Table.Td><Text fw={600} size="sm">{gift.name}</Text></Table.Td>
                    <Table.Td><Text size="sm">S/ {gift.price.toFixed(2)}</Text></Table.Td>
                    <Table.Td><Badge size="sm" variant="light" color="blue">{gift.images.length}</Badge></Table.Td>
                    <Table.Td><Badge size="sm" variant="light" color="violet">{gift.links.length}</Badge></Table.Td>
                    <Table.Td>
                      <Badge color={gift.reserved ? "gray" : "green"} variant="light">
                        {gift.reserved ? "Reservado" : "Disponible"}
                      </Badge>
                    </Table.Td>
                    <Table.Td><Text size="sm" c="dimmed">{gift.reserved_by || "—"}</Text></Table.Td>
                    <Table.Td>
                      <Group gap={4} justify="flex-end">
                        <Tooltip label="Editar" withArrow>
                          <ActionIcon variant="subtle" color="blue" onClick={() => openEditGift(gift)}>
                            <Text size="sm">✏️</Text>
                          </ActionIcon>
                        </Tooltip>
                        {gift.reserved && (
                          <Tooltip label="Quitar reserva" withArrow>
                            <ActionIcon variant="subtle" color="yellow" onClick={() => handleUnreserve(gift.id)}>
                              <Text size="sm">🔓</Text>
                            </ActionIcon>
                          </Tooltip>
                        )}
                        <Tooltip label="Eliminar" withArrow>
                          <ActionIcon variant="subtle" color="red" onClick={() => handleDeleteGift(gift.id)}>
                            <Text size="sm">🗑️</Text>
                          </ActionIcon>
                        </Tooltip>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
                {gifts.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={7}>
                      <Text ta="center" c="dimmed" py="xl">No hay regalos aún. ¡Agrega el primero! 🎁</Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Card>
        </Stack>
      </Container>

      {/* Modal crear/editar regalo */}
      <Modal
        opened={giftModalOpened}
        onClose={closeGiftModal}
        title={
          <Text fw={700} size="lg" style={{ fontFamily: "Arial, Helvetica, sans-serif", color: "#ff4d4d" }}>
            {editingGift ? "Editar Regalo" : "Nuevo Regalo"} 🎁
          </Text>
        }
        size="xl"
        styles={{
          content: { backgroundColor: "rgba(20, 20, 30, 0.95)", borderColor: "rgba(230, 0, 0, 0.3)", fontFamily: "Arial, Helvetica, sans-serif" },
          header: { backgroundColor: "rgba(20, 20, 30, 0.95)" },
          body: { maxHeight: "70vh", overflowY: "auto" },
        }}
      >
        <Stack gap="md">
          <TextInput
            label="Nombre del regalo"
            placeholder="Funko Pop Spider-Man..."
            value={formName}
            onChange={(e) => setFormName(e.currentTarget.value)}
            required
            styles={inputStyles}
          />
          <Textarea
            label="Descripción"
            placeholder="Describe el regalo..."
            rows={3}
            value={formDescription}
            onChange={(e) => setFormDescription(e.currentTarget.value)}
            styles={inputStyles}
          />
          <NumberInput
            label="Precio"
            placeholder="0.00"
            prefix="S/ "
            decimalScale={2}
            value={formPrice}
            onChange={(val) => setFormPrice(Number(val) || 0)}
            styles={inputStyles}
          />

          {/* Imágenes dinámicas */}
          <Divider
            label={<Text size="sm" fw={600} c="red">📷 Imágenes</Text>}
            labelPosition="left"
            color="rgba(230, 0, 0, 0.2)"
          />
          {formImages.map((img, index) => (
            <Group key={index} gap="xs" align="flex-end">
              <TextInput
                label={index === 0 ? "URL de imagen (la primera será la portada)" : `Imagen ${index + 1}`}
                placeholder="https://..."
                value={img.url}
                onChange={(e) => updateImage(index, e.currentTarget.value)}
                styles={inputStyles}
                style={{ flex: 1 }}
              />
              {formImages.length > 1 && (
                <ActionIcon
                  variant="subtle"
                  color="red"
                  size="lg"
                  onClick={() => removeImage(index)}
                  mb={1}
                >
                  <Text size="sm">✕</Text>
                </ActionIcon>
              )}
            </Group>
          ))}
          <Button variant="light" color="blue" size="xs" onClick={addImage} style={{ alignSelf: "flex-start", fontFamily: "Arial, Helvetica, sans-serif" }}>
            + Agregar imagen
          </Button>

          {/* Links dinámicos */}
          <Divider
            label={<Text size="sm" fw={600} c="red">🔗 Links de compra</Text>}
            labelPosition="left"
            color="rgba(230, 0, 0, 0.2)"
          />
          {formLinks.map((link, index) => (
            <Group key={index} gap="xs" align="flex-end">
              <TextInput
                label={`Nombre tienda ${index + 1}`}
                placeholder="Amazon, Falabella..."
                value={link.label}
                onChange={(e) => updateLink(index, "label", e.currentTarget.value)}
                styles={inputStyles}
                style={{ flex: 1 }}
              />
              <TextInput
                label={`URL ${index + 1}`}
                placeholder="https://..."
                value={link.url}
                onChange={(e) => updateLink(index, "url", e.currentTarget.value)}
                styles={inputStyles}
                style={{ flex: 2 }}
              />
              {formLinks.length > 1 && (
                <ActionIcon
                  variant="subtle"
                  color="red"
                  size="lg"
                  onClick={() => removeLink(index)}
                  mb={1}
                >
                  <Text size="sm">✕</Text>
                </ActionIcon>
              )}
            </Group>
          ))}
          <Button variant="light" color="blue" size="xs" onClick={addLink} style={{ alignSelf: "flex-start", fontFamily: "Arial, Helvetica, sans-serif" }}>
            + Agregar link
          </Button>

          <Group justify="flex-end" mt="md">
            <Button variant="subtle" color="gray" onClick={closeGiftModal} style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
              Cancelar
            </Button>
            <Button
              onClick={handleSaveGift}
              variant="gradient"
              gradient={{ from: "#e60000", to: "#cc0000" }}
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
            >
              {editingGift ? "Actualizar" : "Crear"} Regalo
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  );
}
