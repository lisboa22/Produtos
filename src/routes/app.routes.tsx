// Importa a função responsável por criar um navegador em pilha (Stack),
// onde cada nova tela é empilhada sobre a anterior (como um baralho de cartas).
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Importa os componentes das telas que farão parte dessa navegação.
import { Home } from "@/app/Home";
import { Details } from "@/app/Details";

// Importa a tipagem (TypeScript) que define quais rotas existem e quais
// parâmetros cada uma delas espera receber.
import { RootStackParamList } from "./navigationTypes";

// Cria a instância do navegador em pilha, aplicando a tipagem RootStackParamList
// para garantir segurança e autocompletar ao navegar entre as telas.
const Stack = createNativeStackNavigator<RootStackParamList>();

// Declara e exporta o componente que agrupa e configura as rotas da aplicação.
export function AppRoutes() {
  return (
    // Componente contêiner que gerencia a transição e o estado das telas empilhadas.
    <Stack.Navigator
      // Define qual será a primeira tela exibida assim que o app abrir.
      initialRouteName="Home"
      //Oculta o cabeçalho padrão do React Navigation e define cores e estilos
      // Configurações visuais aplicadas por padrão a TODAS as telas dentro deste Navigator.
      screenOptions={{
        // Esconde a barra de título superior padrão (útil quando você cria seu próprio header).
        headerShown: false,
        // Centraliza o título do cabeçalho (caso headerShown seja ativado em alguma tela).
        headerTitleAlign: "center",
        // Define a cor do texto do título e do botão de voltar (branco).
        headerTintColor: "#FFFFFF",
        // Estiliza a barra do cabeçalho em si.
        headerStyle: {
          backgroundColor: "#2C46B1", // Cor de fundo azul escuro.
        },
        // Estiliza a área de conteúdo principal (o "corpo") de todas as telas.
        contentStyle: {
          backgroundColor: "#F1F3F8", // Cor de fundo cinza bem claro.
        },
      }}
    >
      {/* Registra a primeira tela na pilha de navegação */}
      <Stack.Screen
        // Nome único usado para chamar esta tela (ex: navigation.navigate("Home")).
        name="Home"
        // Componente React que será renderizado quando esta rota for acessada.
        component={Home}
        // Opções específicas apenas para a tela Home (sobrescrevem o screenOptions se houver conflito).
        options={{
          title: "Produtos", // Define o título desta tela como "Produtos".
        }}
      />

      {/* Registra a segunda tela na pilha de navegação */}
      <Stack.Screen
        name="Details"
        component={Details}
        // Aqui, "options" recebe uma função que acessa o objeto "route" da tela atual.
        // Isso permite definir o título dinamicamente com base nos dados enviados pela tela anterior.
        options={({ route }) => ({
          title: route.params.name, // Usa a propriedade "name" recebida via parâmetro como título.
        })}
      />
    </Stack.Navigator>
  );
}