// ProfileScreen.tsx
import { useEffect, useState } from "react";
import { View, TextInput, Button, Image, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { supabase } from "../supabase/supabaseClient";
import { decode } from "base64-arraybuffer";

export default function ProfileScreen() {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        // carrega perfil existente
        const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
        if (data) {
          setNome(data.name ?? "");
          setDescricao(data.description ?? "");
          setAvatar(data.avatar_url ?? null);
        }
      }
    };
    getUser();
  }, []);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
      base64: true,
    });

    if (!result.canceled) {
      const base64 = result.assets[0].base64!;
      const fileName = `${userId}.png`;

      // upload no bucket
      const { error } = await supabase.storage
        .from("galeria")
        .upload(`profile/${fileName}`, decode(base64), {
          contentType: "image/png",
          upsert: true,
        });

      if (error) {
        Alert.alert("Erro", error.message);
      } else {
        const { data } = supabase.storage.from("galeria").getPublicUrl(`profile/${fileName}`);
        setAvatar(data.publicUrl);
      }
    }
  };

  // confirmação antes de deletar
  const confirmDelete = () => {
    Alert.alert(
      "Remover foto",
      "Tem certeza que quer remover sua foto de perfil?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Sim", style: "destructive", onPress: deleteImage },
      ],
      { cancelable: true }
    );
  };

  // função que deleta a imagem do storage e atualiza o perfil
  const deleteImage = async () => {
    if (!userId) return;

    const fileName = `${userId}.png`;
    const path = `profile/${fileName}`;

    // remove do bucket
    const { error } = await supabase.storage.from("galeria").remove([path]);

    if (error) {
      Alert.alert("Erro ao remover", error.message);
      return;
    }

    // atualiza avatar_url no perfil (setando null)
    const { error: upsertError } = await supabase.from("profiles").upsert({
      id: userId,
      avatar_url: null,
    });

    if (upsertError) {
      Alert.alert("Erro ao atualizar perfil", upsertError.message);
      return;
    }

    // atualiza state local
    setAvatar(null);
    Alert.alert("Sucesso", "Foto removida.");
  };

  const salvarPerfil = async () => {
    if (!userId) return;
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: userId, name: nome, description: descricao, avatar_url: avatar });

    if (error) {
      Alert.alert("Erro", error.message);
    } else {
      Alert.alert("Sucesso", "Perfil atualizado!");
    }
  };

  return (
    <View style={{ flex:1, justifyContent:"center", padding:20 }}>
      <TextInput placeholder="Nome" value={nome} onChangeText={setNome} style={{borderWidth:1, marginBottom:10}} />
      <TextInput placeholder="Descrição" value={descricao} onChangeText={setDescricao} style={{borderWidth:1, marginBottom:10}} />
      {avatar && <Image source={{ uri: avatar }} style={{ width:100, height:100, borderRadius:50, marginBottom:10 }} />}
      <Button title="Selecionar Foto" onPress={pickImage} />
      {avatar && <Button title="Remover Foto" onPress={confirmDelete} />}
      <Button title="Salvar" onPress={salvarPerfil} />
    </View>
  );
}
