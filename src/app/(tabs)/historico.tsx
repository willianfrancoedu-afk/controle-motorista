
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const STORAGE_KEY = '@controle_motorista:registros';

type Registro = {
  id: string;
  data: string;
  kmInicial: number;
  kmFinal: number;
  distancia: number;
  receita: number;
  despesas: number;
  lucro: number;
  uber: number;
  noventaENove: number;
  indrive: number;
  custoCombustivel: number;
};

const money = (value: number) =>
  value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

export default function HistoricoScreen() {
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregarRegistros = useCallback(async () => {
    try {
      setCarregando(true);
      setErro('');

      const dados = await AsyncStorage.getItem(STORAGE_KEY);
      const lista: Registro[] = dados ? JSON.parse(dados) : [];

      setRegistros(
        Array.isArray(lista)
          ? [...lista].reverse()
          : []
      );
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
      setErro('Não foi possível carregar seus registros.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarRegistros();
    }, [carregarRegistros])
  );

  const totalReceita = registros.reduce(
    (total, item) => total + item.receita,
    0
  );

  const totalDespesas = registros.reduce(
    (total, item) => total + item.despesas,
    0
  );

  const totalLucro = registros.reduce(
    (total, item) => total + item.lucro,
    0
  );

  const totalKm = registros.reduce(
    (total, item) => total + item.distancia,
    0
  );

const excluirRegistro = (id: string) => {
  Alert.alert(
    'Excluir registro',
    'Tem certeza de que deseja excluir este dia? Essa ação não poderá ser desfeita.',
    [
      {
        text: 'Cancelar',
        style: 'cancel',
      },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            const dados = await AsyncStorage.getItem(STORAGE_KEY);
            const lista: Registro[] = dados ? JSON.parse(dados) : [];

            const atualizados = lista.filter(
              (item) => item.id !== id
            );

            await AsyncStorage.setItem(
              STORAGE_KEY,
              JSON.stringify(atualizados)
            );

            setRegistros([...atualizados].reverse());

            Alert.alert(
              'Registro excluído',
              'O dia foi removido do seu histórico.'
            );
          } catch (error) {
            console.error('Erro ao excluir registro:', error);
            Alert.alert(
              'Erro',
              'Não foi possível excluir o registro.'
            );
          }
        },
      },
    ]
  );
};  

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.brand}>CONTROLE MOTORISTA</Text>
        <Text style={styles.title}>Meu histórico</Text>
        <Text style={styles.subtitle}>
          Acompanhe seus resultados de trabalho
        </Text>

        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>
            RESULTADO ACUMULADO
          </Text>

          <Text style={styles.profit}>
            {money(totalLucro)}
          </Text>

          <View style={styles.line}>
            <Text style={styles.label}>Receita bruta</Text>
            <Text style={styles.value}>
              {money(totalReceita)}
            </Text>
          </View>

          <View style={styles.line}>
            <Text style={styles.label}>Despesas</Text>
            <Text style={styles.expense}>
              {money(totalDespesas)}
            </Text>
          </View>

          <View style={styles.line}>
            <Text style={styles.label}>Quilômetros rodados</Text>
            <Text style={styles.value}>
              {totalKm.toLocaleString('pt-BR', {
                maximumFractionDigits: 1,
              })} km
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          DIAS REGISTRADOS ({registros.length})
        </Text>

        {carregando ? (
          <ActivityIndicator
            size="large"
            color="#38BDF8"
            style={styles.loading}
          />
        ) : erro ? (
          <Text style={styles.empty}>{erro}</Text>
        ) : registros.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              Nenhum registro ainda
            </Text>
            <Text style={styles.empty}>
              Quando você salvar seus dias de trabalho,
              eles aparecerão aqui.
            </Text>
          </View>
        ) : (
          registros.map((item) => (
            <View key={item.id} style={styles.recordCard}>
              <View style={styles.recordHeader}>
                <Text style={styles.recordDate}>
                  {item.data}
                </Text>
                <Text style={styles.recordKm}>
                  {item.distancia.toLocaleString('pt-BR')} km
                </Text>
              </View>

              <View style={styles.line}>
                <Text style={styles.label}>Receita</Text>
                <Text style={styles.value}>
                  {money(item.receita)}
                </Text>
              </View>

              <View style={styles.line}>
                <Text style={styles.label}>Despesas</Text>
                <Text style={styles.expense}>
                  {money(item.despesas)}
                </Text>
              </View>

              <View style={styles.line}>
                <Text style={styles.label}>Lucro líquido</Text>
                <Text style={styles.recordProfit}>
                  {money(item.lucro)}
                </Text>
              </View>

              <View style={styles.divider} />

              <Text style={styles.appsTitle}>
                GANHOS POR APLICATIVO
              </Text>

              <View style={styles.line}>
                <Text style={styles.label}>Uber</Text>
                <Text style={styles.value}>
                  {money(item.uber)}
                </Text>
              </View>

              <View style={styles.line}>
                <Text style={styles.label}>99</Text>
                <Text style={styles.value}>
                  {money(item.noventaENove)}
                </Text>
              </View>

              <View style={styles.line}>
                <Text style={styles.label}>InDrive</Text>
                <Text style={styles.value}>
                  {money(item.indrive)}
                </Text>
              </View>
              <Pressable
                style={styles.deleteButton}
                onPress={() => excluirRegistro(item.id)}
              >
                <Text style={styles.deleteButtonText}>
                  Excluir este dia
                </Text>
              </Pressable>
            </View>
          ))
        )}

        <Text style={styles.footer}>
          CONTROLE MOTORISTA • GESTÃO FINANCEIRA
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B14',
  },
  content: {
    padding: 22,
    paddingBottom: 45,
  },
  brand: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 15,
  },
deleteButton: {
  backgroundColor: '#351820',
  borderWidth: 1,
  borderColor: '#7F1D1D',
  borderRadius: 10,
  padding: 13,
  alignItems: 'center',
  marginTop: 20,
},

deleteButtonText: {
  color: '#F87171',
  fontSize: 13,
  fontWeight: '800',
},
  title: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '900',
    marginTop: 12,
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 7,
    marginBottom: 25,
  },
  summary: {
    backgroundColor: '#0D1726',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 18,
    padding: 20,
    marginBottom: 30,
  },
  summaryTitle: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  profit: {
    color: '#38BDF8',
    fontSize: 30,
    fontWeight: '900',
    marginTop: 12,
    marginBottom: 20,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  label: {
    color: '#94A3B8',
    fontSize: 13,
  },
  value: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  expense: {
    color: '#F87171',
    fontSize: 14,
    fontWeight: '700',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 15,
  },
  loading: {
    marginTop: 30,
  },
  emptyCard: {
    backgroundColor: '#0D1726',
    borderRadius: 15,
    padding: 22,
    alignItems: 'center',
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 8,
  },
  empty: {
    color: '#94A3B8',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
  },
  recordCard: {
    backgroundColor: '#0D1726',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 16,
    padding: 18,
    marginBottom: 15,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recordDate: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  recordKm: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '800',
  },
  recordProfit: {
    color: '#4ADE80',
    fontSize: 15,
    fontWeight: '900',
  },
  divider: {
    height: 1,
    backgroundColor: '#263449',
    marginTop: 18,
    marginBottom: 15,
  },
  appsTitle: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },
  footer: {
    color: '#475569',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 35,
    letterSpacing: 1,
  },
});
