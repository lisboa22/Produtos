// Importa os componentes visuais nativos do React Native e o utilitário de alertas
import { View, Image, Text, FlatList, Alert, TouchableOpacity } from "react-native";
// Importa os hooks do React para gerenciar estados, efeitos colaterais e memorização de valores
import { useState, useEffect, useMemo } from "react";
// Importa o seletor de imagens da galeria
import * as ImagePicker from "expo-image-picker";

// Importa os métodos de manipulação do armazenamento local e a tipagem do item
import { itemsStorage, ItemStorage } from "@/storage/itemsStorage";
// Importa as funções que guardam e apagam a foto na pasta permanente do app
import { saveImage, removeImage } from "@/storage/imageStorage";

// Importa os componentes personalizados da aplicação
import { Button } from "@/componentes/Button";
import { Input } from "@/componentes/Input";
import { Item } from "@/componentes/Item";

// Importa a tipagem das props de uma tela da pilha de navegação
import { NativeStackScreenProps } from "@react-navigation/native-stack";

// Importa a tipagem com as rotas e seus parâmetros
import { RootStackParamList } from "@/routes/navigationTypes";

// Importa a folha de estilos específica desta tela
import { styles } from "./styles";

// Define as props da tela Home (recebe o objeto navigation)
type Props = NativeStackScreenProps<RootStackParamList, "Home">;

// Ignora maiúsculas/minúsculas e acentos na busca (ex.: "cafe" encontra "Café")
function normalize(text: string) {
  return text
    .normalize("NFD") // Separa os caracteres de seus respectivos acentos
    .replace(/[\u0300-\u036f]/g, "") // Remove os acentos isolados usando expressão regular
    .toLowerCase() // Converte todo o texto para letras minúsculas
    .trim(); // Remove espaços em branco extras no início e no fim
}

// Declara e exporta o componente principal da tela Home, recebendo navigation por props
export function Home({ navigation }: Props) {
  // Estados para armazenar os valores digitados nos campos do formulário
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  // Estado que guarda o endereço temporário da foto escolhida na galeria
  const [image, setImage] = useState<string | undefined>(undefined);
  // Estado para armazenar o termo digitado no campo de busca/filtro
  const [search, setSearch] = useState("");
  // Estado que guarda a lista completa de produtos carregados do armazenamento
  const [items, setItems] = useState<ItemStorage[]>([]);

  // Abre a galeria para o usuário escolher a foto do produto
  async function handlePickImage() {
    // Solicita permissão ao usuário para acessar a biblioteca de mídia do dispositivo
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    // Se o usuário negar a permissão, exibe um alerta informativo e interrompe a função
    if (!permission.granted) {
      return Alert.alert("Permissão", "Precisamos de acesso à galeria para escolher a foto.");
    }

    // Abre a galeria configurada para aceitar apenas imagens, com recorte quadrado (1:1) e compressão (0.7)
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    // Se o usuário não cancelou a seleção, salva o caminho (URI) da primeira imagem escolhida no estado
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  }

  // Abre a tela de detalhes enviando os dados do produto que foi clicado
  function handleOpenDetails(item: ItemStorage) {
    // Dispara a navegação para a rota "Details" passando os dados do produto como parâmetros
    navigation.navigate("Details", {
      productId: String(item.id), // Converte o ID para string, conforme esperado pela tipagem da rota
      name: item.name,
      description: item.description,
      quantity: item.quantity,
      price: item.price,
      image: item.image,
    });
  }

  // Função assíncrona responsável por buscar os itens salvos e atualizar o estado
  async function getItems() {
    try {
      // Busca todos os produtos armazenados localmente no dispositivo
      const response = await itemsStorage.get();
      // Atualiza o estado "items" com os dados retornados
      setItems(response);
    } catch (error) {
      // Caso ocorra falha na leitura, registra o erro no console e avisa o usuário
      console.log(error);
      Alert.alert("Erro", "Não foi possível carregar os produtos.");
    }
  }

  // Função assíncrona executada ao clicar no botão "Adicionar"
  async function handleAdd() {
    // Limpa espaços extras das entradas e padroniza a vírgula do preço para ponto decimal
    const productName = name.trim();
    const productDescription = description.trim();
    const productQuantity = quantity.trim();
    const productPrice = price.trim().replace(",", ".");

    // Valida se o nome do produto foi preenchido
    if (!productName) {
      return Alert.alert("Adicionar", "Informe o nome do produto.");
    }

    // Valida se a quantidade é um número inteiro positivo (maior ou igual a 1)
    if (!/^\d+$/.test(productQuantity) || Number(productQuantity) < 1) {
      return Alert.alert("Adicionar", "Informe uma quantidade válida (número inteiro, mínimo 1).");
    }

    // Valida se o preço foi preenchido, se é um número válido e não negativo
    if (!productPrice || isNaN(Number(productPrice)) || Number(productPrice) < 0) {
      return Alert.alert("Adicionar", "Informe um valor válido (ex.: 12,50).");
    }

    try {
      // Copia a foto escolhida para a pasta permanente do app e guarda só o nome do arquivo
      const savedImage = image ? await saveImage(image) : undefined;

      // Salva o novo produto no armazenamento local convertendo quantidade e preço para número
      await itemsStorage.add({
        name: productName,
        description: productDescription,
        quantity: Number(productQuantity),
        price: Number(productPrice),
        image: savedImage,
      });
      // Recarrega a lista de produtos na tela para exibir o novo item imediatamente
      await getItems();

      // Limpa os campos do formulário após salvar
      setName("");
      setDescription("");
      setQuantity("");
      setPrice("");
      setImage(undefined);
    } catch (error) {
      // Trata possíveis falhas ao salvar a imagem ou gravar os dados no armazenamento
      console.log(error);
      Alert.alert("Erro", "Não foi possível adicionar o produto.");
    }
  }

  // Exibe uma caixa de diálogo de confirmação antes de excluir um produto da lista
  function handleRemove(item: ItemStorage) {
    // Abre um alerta nativo com dois botões: cancelar ("Não") ou confirmar ("Sim")
    Alert.alert("Remover", `Deseja remover "${item.name}"?`, [
      { text: "Não", style: "cancel" },
      {
        text: "Sim",
        style: "destructive", // Destaca o botão em vermelho no iOS para indicar ação destrutiva
        onPress: async () => {
          try {
            // Remove o item pelo ID, apaga a foto dele e recarrega a lista atualizada na tela
            await itemsStorage.remove(item.id);
            removeImage(item.image);
            await getItems();
          } catch (error) {
            console.log(error);
            Alert.alert("Erro", "Não foi possível remover o produto.");
          }
        },
      },
    ]);
  }

  // Hook que carrega os itens salvos assim que a tela é montada pela primeira vez
  useEffect(() => {
    getItems();
  }, []); // O array de dependências vazio garante que execute apenas uma vez na montagem

  // Memoriza a lista filtrada para evitar reprocessamentos desnecessários a cada renderização
  const filteredItems = useMemo(() => {
    const term = normalize(search);

    // Se o campo de busca estiver vazio, retorna todos os produtos
    if (!term) {
      return items;
    }

    // Retorna apenas os produtos cujo nome normalizado contém o termo pesquisado
    return items.filter((item) => normalize(item.name).includes(term));
  }, [items, search]); // Só recalcula o filtro quando a lista "items" ou o texto "search" mudarem

  // Renderiza a estrutura visual da tela
  return (
    // Contêiner principal que ocupa toda a área da tela
    <View style={styles.container}>
      {/* Exibe a imagem do logotipo no topo da tela */}
      <Image source={require("../../../assets/logo1.png")} style={styles.logo} />

      {/* Área do formulário de cadastro de novos produtos */}
      <View style={styles.form}>
        {/* Campo de texto controlado para o nome do produto */}
        <Input
          placeholder="Nome do produto"
          value={name}
          onChangeText={setName}
        />

        {/* Campo de texto controlado para a descrição do produto */}
        <Input
          placeholder="Descrição"
          value={description}
          onChangeText={setDescription}
        />

        {/* Agrupa os campos de quantidade e valor lado a lado */}
        <View style={styles.row}>
          <View style={styles.rowItem}>
            {/* Campo numérico para a quantidade */}
            <Input
              placeholder="Quantidade"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric" // Abre o teclado numérico no celular
            />
          </View>

          <View style={styles.rowItem}>
            {/* Campo numérico com separador decimal para o preço */}
            <Input
              placeholder="Valor (R$)"
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad" // Abre o teclado numérico com ponto/vírgula
            />
          </View>
        </View>

        {/* Escolha da foto do produto, com pré-visualização */}
        <TouchableOpacity
          style={styles.photoButton}
          activeOpacity={0.7} // Define a opacidade do botão ao ser pressionado
          onPress={handlePickImage}
        >
          {/* Renderização condicional: mostra a miniatura apenas se uma imagem foi selecionada */}
          {image ? (
            <Image source={{ uri: image }} style={styles.photoPreview} />
          ) : null}
          {/* Alterna o texto do botão dependendo se já existe uma foto escolhida */}
          <Text style={styles.photoButtonText}>
            {image ? "Trocar foto" : "Escolher foto do produto"}
          </Text>
        </TouchableOpacity>

        {/* Botão que dispara a função de adicionar produto */}
        <Button title="Adicionar" activeOpacity={0.2} onPress={handleAdd} />
      </View>

      {/* Área inferior contendo o filtro, o contador e a lista de produtos */}
      <View style={styles.content}>
        {/* Campo de busca que atualiza o estado "search" a cada letra digitada */}
        <Input
          placeholder="Filtrar por nome do produto"
          value={search}
          onChangeText={setSearch}
        />

        {/* Contador que mostra quantos itens estão visíveis em relação ao total */}
        <View style={styles.header}>
          <Text style={styles.counter}>
            {filteredItems.length} de {items.length} produto(s)
          </Text>
        </View>

        {/* Lista performática que renderiza os produtos filtrados */}
        <FlatList
          data={filteredItems} // Fonte de dados da lista
          keyExtractor={(item) => String(item.id)} // Define uma chave única para cada item da lista
          // Define como cada item individual será desenhado na tela usando o componente <Item />
          renderItem={({ item }) => (
            <Item
              data={item}
              onRemove={() => handleRemove(item)}
              onDetails={() => handleOpenDetails(item)}
            />
          )}
          showsVerticalScrollIndicator={false} // Oculta a barra de rolagem vertical
          keyboardShouldPersistTaps="handled" // Permite clicar nos itens mesmo com o teclado aberto
          ItemSeparatorComponent={() => <View style={styles.separator} />} // Espaçamento entre os itens
          contentContainerStyle={styles.listContent} // Estilo interno do contêiner da lista
          // Componente exibido automaticamente quando a lista está vazia
          ListEmptyComponent={() => (
            <Text style={styles.empty}>
              {/* Diferencia se não há produtos cadastrados ou se a busca não encontrou resultados */}
              {items.length === 0
                ? "Nenhum produto cadastrado."
                : "Nenhum produto encontrado para esse filtro."}
            </Text>
          )}
        />
      </View>
    </View>
  );
}