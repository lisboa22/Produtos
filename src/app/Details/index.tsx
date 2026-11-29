// Importa os componentes visuais nativos do React Native, incluindo a área com rolagem (ScrollView)
import { View, Text, Image, ScrollView } from "react-native";
// Importa um ícone vetorial de imagem da biblioteca Lucide para servir de fallback (espaço reservado)
import { ImageIcon } from "lucide-react-native";

// Importa a tipagem das props de uma tela da pilha de navegação
import { NativeStackScreenProps } from "@react-navigation/native-stack";
// Importa a tipagem com as rotas e seus parâmetros
import { RootStackParamList } from "@/routes/navigationTypes";

// Monta o endereço completo da foto a partir do nome salvo
import { getImageUri } from "@/storage/imageStorage";

// Botão personalizado do app (o mesmo usado na Home)
import { Button } from "@/componentes/Button";

// Importa a folha de estilos específica desta tela
import { styles } from "./styles";

// Define as props da tela Details (recebe navigation e route)
type Props = NativeStackScreenProps<RootStackParamList, "Details">;

// 1234.5 -> "R$ 1.234,50"
// Função utilitária que formata um valor numérico para o padrão monetário brasileiro (Real)
function formatPrice(value: number) {
  // Garante duas casas decimais e separa a parte inteira dos centavos pelo ponto
  const [integer, decimal] = value.toFixed(2).split(".");
  // Insere pontos a cada três dígitos na parte inteira usando regex e junta com a vírgula dos centavos
  return `R$ ${integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${decimal}`;
}

// Declara e exporta o componente da tela de Detalhes, desestruturando navigation e route das props
export function Details({ navigation, route }: Props) {
  // Dados do produto enviados pela tela Home
  // Extrai cada propriedade passada via parâmetros de navegação dentro de route.params
  const { productId, name, description, quantity, price, image } = route.params;

  // Volta para a tela anterior (lista de produtos)
  function handleGoBack() {
    // Desempilha a tela atual e retorna para a tela anterior no histórico de navegação
    navigation.goBack();
  }

  // Renderiza a estrutura visual da tela
  return (
    // Contêiner rolável que permite visualizar todo o conteúdo mesmo em telas pequenas
    <ScrollView
      style={styles.container} // Estilo aplicado à área externa do ScrollView
      contentContainerStyle={styles.containerContent} // Estilo aplicado ao conteúdo interno rolável
      showsVerticalScrollIndicator={false} // Oculta a barra de rolagem lateral
    >
      {/* Cartão ou seção central que agrupa as informações do produto */}
      <View style={styles.content}>
        {/* Foto do produto (ou ícone quando não há foto) */}
        {/* Operador ternário: verifica se o produto possui uma imagem cadastrada */}
        {image ? (
          // Se existir imagem, busca o caminho completo no armazenamento local e a renderiza
          <Image source={{ uri: getImageUri(image) }} style={styles.image} />
        ) : (
          // Caso contrário, exibe uma caixa cinza com um ícone genérico no centro
          <View style={[styles.image, styles.imagePlaceholder]}>
            <ImageIcon size={48} color="#B0B4BC" />
          </View>
        )}

        {/* Rótulo e valor do identificador único do produto */}
        <Text style={styles.label}>Código</Text>
        <Text style={styles.value}>{productId}</Text>

        {/* Rótulo e valor do nome do produto */}
        <Text style={styles.label}>Produto</Text>
        <Text style={styles.value}>{name}</Text>

        {/* A descrição é opcional, então só aparece se foi preenchida */}
        {/* O operador "!!" converte a string para booleano (true se houver texto, false se estiver vazia) */}
        {!!description && (
          // Fragment (<>) usado para agrupar os dois textos sem precisar criar uma View extra
          <>
            <Text style={styles.label}>Descrição</Text>
            <Text style={styles.value}>{description}</Text>
          </>
        )}

        {/* Rótulo e valor da quantidade em estoque */}
        <Text style={styles.label}>Quantidade</Text>
        <Text style={styles.value}>{quantity}</Text>

        {/* Rótulo e valor do preço já formatado em Reais */}
        <Text style={styles.label}>Preço</Text>
        <Text style={styles.price}>{formatPrice(price)}</Text>

        {/* Botão personalizado que aciona o retorno para a tela anterior */}
        <Button title="Voltar" activeOpacity={0.2} onPress={handleGoBack} />
      </View>
    </ScrollView>
  );
}