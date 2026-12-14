
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const STORAGE_KEY = '@controle_motorista:registros';

const DESPESAS_STORAGE_KEY = '@controle_motorista:despesas';
const PAGAMENTOS_STORAGE_KEY = '@controle_motorista:pagamentos';

type Despesa = {
  id: string;
  descricao: string;
  categoria: string;
  valor: number;
  data: string;
  vencimento: string;
};

type Pagamento = {
  id: string;
  despesaId: string;
  descricao: string;
  categoria: string;
  valor: number;
  dataPagamento: string;
  competencia: string;
};

type Registro = {
  id: string;
  data: string;
  distancia: number;
  receita: number;
  despesas: number;
  lucro: number;
  uber: number;
  noventaENove: number;
  indrive: number;
  custoCombustivel: number;
};

type Periodo = 'hoje' | 'semana' | 'mes';

const money = (value: number) =>
  value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

function converterData(data: string): Date | null {
  const partes = data.split('/');

  if (partes.length !== 3) {
    return null;
  }

  const dia = Number(partes[0]);
  const mes = Number(partes[1]);
  const ano = Number(partes[2]);

  if (!dia || !mes || !ano) {
    return null;
  }

  const resultado = new Date(ano, mes - 1, dia);

  if (
    resultado.getDate() !== dia ||
    resultado.getMonth() !== mes - 1 ||
    resultado.getFullYear() !== ano
  ) {
    return null;
  }

  return resultado;
}

export default function RelatoriosScreen() {
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [despesas, setDespesas] = useState<Despesa[]>([]);
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [periodo, setPeriodo] = useState<Periodo>('hoje');

  const carregarRegistros = useCallback(async () => {
    try {
      setCarregando(true);

      const dados = await AsyncStorage.getItem(STORAGE_KEY);
      const lista = dados ? JSON.parse(dados) : [];

      const dadosDespesas = await AsyncStorage.getItem(DESPESAS_STORAGE_KEY);
      const listaDespesas = dadosDespesas ? JSON.parse(dadosDespesas) : [];

      const dadosPagamentos = await AsyncStorage.getItem(
        PAGAMENTOS_STORAGE_KEY
      );
      const listaPagamentos = dadosPagamentos
        ? JSON.parse(dadosPagamentos)
        : [];

      setRegistros(Array.isArray(lista) ? lista : []);
      setDespesas(Array.isArray(listaDespesas) ? listaDespesas : []);
      setPagamentos(
        Array.isArray(listaPagamentos) ? listaPagamentos : []
      );
    } catch (error) {
      console.error('Erro ao carregar relatórios:', error);
      setRegistros([]);
      setDespesas([]);
      setPagamentos([]);
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarRegistros();
    }, [carregarRegistros])
  );

  const dadosPeriodo = useMemo(() => {
    const hoje = new Date();
    const inicio = new Date(
      hoje.getFullYear(),
      hoje.getMonth(),
      hoje.getDate()
    );
    const fim = new Date(inicio);

    if (periodo === 'hoje') {
      fim.setDate(fim.getDate() + 1);
    } else if (periodo === 'semana') {
      const diaSemana = inicio.getDay();
      const diasDesdeSegunda = diaSemana === 0 ? 6 : diaSemana - 1;

      inicio.setDate(inicio.getDate() - diasDesdeSegunda);
      fim.setTime(inicio.getTime());
      fim.setDate(fim.getDate() + 7);
    } else {
      inicio.setDate(1);
      fim.setFullYear(inicio.getFullYear(), inicio.getMonth() + 1, 1);
    }

    return registros.filter((item) => {
      const dataRegistro = converterData(item.data);

      if (!dataRegistro) {
        return false;
      }

      return (
        dataRegistro.getTime() >= inicio.getTime() &&
        dataRegistro.getTime() < fim.getTime()
      );
    });
  }, [registros, periodo]);


  const pagamentosPeriodo = useMemo(() => {
    const hoje = new Date();
    const inicio = new Date(
      hoje.getFullYear(),
      hoje.getMonth(),
      hoje.getDate()
    );
    const fim = new Date(inicio);

    if (periodo === 'hoje') {
      fim.setDate(fim.getDate() + 1);
    } else if (periodo === 'semana') {
      const diaSemana = inicio.getDay();
      const diasDesdeSegunda = diaSemana === 0 ? 6 : diaSemana - 1;

      inicio.setDate(inicio.getDate() - diasDesdeSegunda);
      fim.setTime(inicio.getTime());
      fim.setDate(fim.getDate() + 7);
    } else {
      inicio.setDate(1);
      fim.setFullYear(inicio.getFullYear(), inicio.getMonth() + 1, 1);
    }

    return pagamentos.filter((item) => {
      const dataPagamento = converterData(item.dataPagamento);

      if (!dataPagamento) {
        return false;
      }

      return (
        dataPagamento.getTime() >= inicio.getTime() &&
        dataPagamento.getTime() < fim.getTime()
      );
    });
  }, [pagamentos, periodo]);

  const totalDespesasAdicionais = pagamentosPeriodo.reduce(
    (total, item) => total + (Number(item.valor) || 0),
    0
  );


  const totais = useMemo(() => {
    const receita = dadosPeriodo.reduce(
      (total, item) => total + (Number(item.receita) || 0),
      0
    );

    const despesas = dadosPeriodo.reduce(
      (total, item) => total + (Number(item.despesas) || 0),
      0
    );

    const lucro = dadosPeriodo.reduce(
      (total, item) => total + (Number(item.lucro) || 0),
      0
    );

    const km = dadosPeriodo.reduce(
      (total, item) => total + (Number(item.distancia) || 0),
      0
    );

    const combustivel = dadosPeriodo.reduce(
      (total, item) => total + (Number(item.custoCombustivel) || 0),
      0
    );

    const uber = dadosPeriodo.reduce(
      (total, item) => total + (Number(item.uber) || 0),
      0
    );

    const noventaENove = dadosPeriodo.reduce(
      (total, item) => total + (Number(item.noventaENove) || 0),
      0
    );

    const indrive = dadosPeriodo.reduce(
      (total, item) => total + (Number(item.indrive) || 0),
      0
    );

    const dias = new Set(dadosPeriodo.map((item) => item.data)).size;

    return {
      receita,
      despesas,
      lucro,
      km,
      combustivel,
      uber,
      noventaENove,
      indrive,
      dias,
      lucroMedio: dias > 0 ? lucro / dias : 0,
      lucroPorKm: km > 0 ? lucro / km : 0,
    };
  }, [dadosPeriodo]);

  const lucroAposCustos = totais.lucro - totalDespesasAdicionais;

  const tituloPeriodo = {
    hoje: 'RESULTADO DE HOJE',
    semana: 'RESULTADO DA SEMANA',
    mes: 'RESULTADO DO MÊS',
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.brand}>CONTROLE MOTORISTA</Text>

        <Text style={styles.title}>Meus relatórios</Text>

        <Text style={styles.subtitle}>
          Acompanhe seu desempenho financeiro
        </Text>

        <View style={styles.periodos}>
          <Pressable
            style={[
              styles.periodoButton,
              periodo === 'hoje' && styles.periodoAtivo,
            ]}
            onPress={() => setPeriodo('hoje')}
          >
            <Text
              style={[
                styles.periodoTexto,
                periodo === 'hoje' && styles.periodoTextoAtivo,
              ]}
            >
              Hoje
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.periodoButton,
              periodo === 'semana' && styles.periodoAtivo,
            ]}
            onPress={() => setPeriodo('semana')}
          >
            <Text
              style={[
                styles.periodoTexto,
                periodo === 'semana' && styles.periodoTextoAtivo,
              ]}
            >
              Semana
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.periodoButton,
              periodo === 'mes' && styles.periodoAtivo,
            ]}
            onPress={() => setPeriodo('mes')}
          >
            <Text
              style={[
                styles.periodoTexto,
                periodo === 'mes' && styles.periodoTextoAtivo,
              ]}
            >
              Mês
            </Text>
          </Pressable>
        </View>

        <View style={styles.cardPrincipal}>
          <Text style={styles.cardLabel}>
            {tituloPeriodo[periodo]}
          </Text>

          {carregando ? (
            <ActivityIndicator
              size="large"
              color="#38BDF8"
              style={styles.loading}
            />
          ) : (
            <>
              <Text style={styles.lucro}>
                {money(totais.lucro)}
              </Text>

              <Text style={styles.lucroLegenda}>
                Lucro antes dos custos adicionais
              </Text>

              <View style={styles.divisorLucro} />

              <Text style={styles.lucroLegenda}>
                Pagamentos adicionais realizados
              </Text>

              <Text style={styles.metricExpense}>
                {money(totalDespesasAdicionais)}
              </Text>
            </>
          )}
        </View>

        {!carregando && (
          <>
            <View style={styles.grid}>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Receita bruta</Text>
                <Text style={styles.metricValue}>
                  {money(totais.receita)}
                </Text>
              </View>

              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Despesas</Text>
                <Text style={styles.metricExpense}>
                  {money(totais.despesas)}
                </Text>
              </View>

              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Quilômetros</Text>
                <Text style={styles.metricValue}>
                  {totais.km.toLocaleString('pt-BR', {
                    maximumFractionDigits: 1,
                  })} km
                </Text>
              </View>

              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Combustível</Text>
                <Text style={styles.metricExpense}>
                  {money(totais.combustivel)}
                </Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                GANHOS POR APLICATIVO
              </Text>

              <View style={styles.line}>
                <Text style={styles.label}>Uber</Text>
                <Text style={styles.value}>
                  {money(totais.uber)}
                </Text>
              </View>

              <View style={styles.line}>
                <Text style={styles.label}>99</Text>
                <Text style={styles.value}>
                  {money(totais.noventaENove)}
                </Text>
              </View>

              <View style={styles.line}>
                <Text style={styles.label}>InDrive</Text>
                <Text style={styles.value}>
                  {money(totais.indrive)}
                </Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                DESEMPENHO
              </Text>

              <View style={styles.line}>
                <Text style={styles.label}>Dias registrados</Text>
                <Text style={styles.value}>
                  {totais.dias}
                </Text>
              </View>

              <View style={styles.line}>
                <Text style={styles.label}>Lucro médio por dia</Text>
                <Text style={styles.value}>
                  {money(totais.lucroMedio)}
                </Text>
              </View>

              <View style={styles.line}>
                <Text style={styles.label}>Lucro por quilômetro</Text>
                <Text style={styles.value}>
                  {money(totais.lucroPorKm)}
                </Text>
              </View>
            </View>

            {dadosPeriodo.length === 0 && (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>
                  Nenhum registro neste período
                </Text>
                <Text style={styles.emptyText}>
                  Salve seus dias de trabalho para visualizar
                  seus resultados aqui.
                </Text>
              </View>
            )}
          </>
        )}

        <Text style={styles.footer}>
          CONTROLE MOTORISTA • GESTÃO FINANCEIRA
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  divisorLucro: {
    height: 1,
    backgroundColor: '#26364D',
    marginVertical: 16,
  },
  lucroFinal: {
    color: '#4ADE80',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 8,
  },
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
  periodos: {
    flexDirection: 'row',
    backgroundColor: '#0D1726',
    borderRadius: 12,
    padding: 5,
    marginBottom: 20,
  },
  periodoButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 9,
  },
  periodoAtivo: {
    backgroundColor: '#17334A',
  },
  periodoTexto: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '700',
  },
  periodoTextoAtivo: {
    color: '#38BDF8',
  },
  cardPrincipal: {
    backgroundColor: '#0D1726',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 18,
    padding: 22,
    marginBottom: 15,
  },
  cardLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  lucro: {
    color: '#4ADE80',
    fontSize: 32,
    fontWeight: '900',
    marginTop: 15,
  },
  lucroLegenda: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 5,
  },
  loading: {
    marginVertical: 25,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  metricCard: {
    width: '48%',
    backgroundColor: '#0D1726',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 15,
    marginBottom: 12,
  },
  metricLabel: {
    color: '#94A3B8',
    fontSize: 12,
    marginBottom: 10,
  },
  metricValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  metricExpense: {
    color: '#F87171',
    fontSize: 16,
    fontWeight: '800',
  },
  card: {
    backgroundColor: '#0D1726',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 16,
    padding: 18,
    marginBottom: 15,
  },
  sectionTitle: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 5,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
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
  emptyCard: {
    backgroundColor: '#0D1726',
    borderRadius: 15,
    padding: 22,
    alignItems: 'center',
    marginTop: 5,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 9,
    lineHeight: 20,
  },
  footer: {
    color: '#475569',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 30,
    letterSpacing: 1,
  },
});
