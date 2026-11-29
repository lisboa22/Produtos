// Importa os componentes visuais nativos do React Native para montar a estrutura do card
import { View, Text, TouchableOpacity, Image } from "react-native";
// Importa os ícones de lixeira (excluir) e imagem (espaço reservado) da biblioteca Lucide
import { Trash2, ImageIcon } from "lucide-react-native";

// Importa a tipagem que define a estrutura de um produto salvo
import { ItemStorage } from "@/storage/itemsStorage";
// Importa a função que monta o caminho completo da foto a partir do nome salvo
import { getImageUri } from "@/storage/imageStorage";

// Importa a folha de estilos específica deste componente
import { styles } from "./styles";

// Define a tipagem das propriedades (props) que o componente Item espera receber:
// - data: os dados do produto em si
// - onRemove: função executada ao clicar no ícone de lixeira
// - onDetails: função executada ao clicar em "Ver detalhes"
type Props = {
  data: ItemStorage;
  onRemove: () => void;
  onDetails: () => void;
};

// 1234.5 -> "R$ 1.234,50"
// Função utilitária que formata um número para o padrão monetário brasileiro (Real)
function formatPrice(value: number) {
  // Garante duas casas decimais e separa a parte inteira dos centavos pelo ponto
  const [integer, decimal] = value.toFixed(2).split(".");
  // Insere pontos a cada três dígitos na parte inteira usando regex e junta com a vírgula dos centavos
  return `R$ ${integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${decimal}`;
}

// Declara e exporta o componente visual que representa um card de produto na lista
export function Item({ data, onRemove, onDetails }: Props) {
  return (
    // Contêiner principal do card do produto
    <View style={styles.container}>
      {/* Foto do produto à esquerda (ou ícone quando não há foto) */}
      {/* Operador ternário: verifica se o produto possui uma foto salva */}
      {data.image ? (
        // Se existir foto, busca a URI completa no armazenamento local e a renderiza
        <Image source={{ uri: getImageUri(data.image) }} style={styles.image} />
      ) : (
        // Caso contrário, exibe um quadro cinza com o ícone genérico de imagem no centro
        <View style={[styles.image, styles.imagePlaceholder]}>
          <ImageIcon size={32} color="#B0B4BC" />
        </View>
      )}

      {/* Conteúdo do card à direita da foto */}
      <View style={styles.content}>
        {/* Linha superior do card contendo a etiqueta de ID à esquerda e o botão de excluir à direita */}
        <View style={styles.top}>
          {/* Etiqueta (badge) que exibe o código identificador do produto */}
          <View style={styles.idBadge}>
            <Text style={styles.idText}>ID {data.id}</Text>
          </View>

          {/* Botão clicável com o ícone de lixeira para remover o produto */}
          <TouchableOpacity
            activeOpacity={0.7} // Define a opacidade ao pressionar o botão
            onPress={onRemove} // Dispara a função de remoção recebida via props
            // Expande a área sensível ao toque em 10px para todos os lados, facilitando o clique no ícone pequeno
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Trash2 size={18} color="#828282" />
          </TouchableOpacity>
        </View>

        {/* Nome do produto, limitado a no máximo 2 linhas (corta com "..." se ultrapassar) */}
        <Text style={styles.name} numberOfLines={2}>
          {data.name}
        </Text>

        {/* Descrição do produto, também limitada a no máximo 2 linhas */}
        <Text style={styles.description} numberOfLines={2}>
          {data.description}
        </Text>

        {/* Linha que agrupa as informações de quantidade e valor lado a lado */}
        <View style={styles.infoRow}>
          {/* Coluna com o rótulo e o valor da quantidade */}
          <View style={styles.info}>
            <Text style={styles.label}>Quantidade</Text>
            <Text style={styles.value}>{data.quantity}</Text>
          </View>

          {/* Coluna com o rótulo e o preço já formatado em Reais */}
          <View style={styles.info}>
            <Text style={styles.label}>Valor</Text>
            <Text style={styles.value}>{formatPrice(data.price)}</Text>
          </View>
        </View>

        {/* Botão dentro do card, abaixo do valor */}
        {/* Área clicável que abre a tela de detalhes completos do produto */}
        <TouchableOpacity
          style={styles.detailsButton}
          activeOpacity={0.7}
          onPress={onDetails} // Dispara a função de navegação para detalhes recebida via props
        >
          <Text style={styles.detailsButtonText}>Ver detalhes</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}