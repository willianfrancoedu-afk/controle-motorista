import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const STORAGE_KEY = '@controle_motorista:registros';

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
};


const formatMoney = (value: number) =>
  value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

function converterData(data: string): Date {
  const partes = data.split('/');

  if (partes.length !== 3) {
    return new Date('invalid');
  }

  const dia = Number(partes[0]);
  const mes = Number(partes[1]);
  const ano = Number(partes[2]);

  return new Date(ano, mes - 1, dia);
}

function MetricCard({
  title,
  value,
  subtitle,
  symbol,
}: {
  title: string;
  value: string;
  subtitle: string;
  symbol: string;
}) {
  return (
    <View style={styles.metricCard}>
      <View style={styles.metricHeader}>
        <Text style={styles.metricSymbol}>{symbol}</Text>
        <Text style={styles.metricTitle}>{title}</Text>
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricSubtitle}>{subtitle}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();

  const [registros, setRegistros] = useState<Registro[]>([]);
  const [metaSemanal, setMetaSemanal] = useState(2500);
  const [inicioSemana, setInicioSemana] = useState('Segunda-feira');
  const [graficoAtivo, setGraficoAtivo] = useState(true);

  const carregarConfiguracoesMetas = async () => {
    try {
      const dados = await AsyncStorage.getItem('@controle_motorista:metas');

      if (dados) {
        const configuracoes = JSON.parse(dados);

        setMetaSemanal(Number(configuracoes.meta) || 2500);
        setInicioSemana(configuracoes.inicioSemana || 'Segunda-feira');
        setGraficoAtivo(configuracoes.graficoAtivo ?? true);
      }
    } catch (error) {
      console.log('Erro ao carregar configurações das metas:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      carregarConfiguracoesMetas();
      const carregarRegistros = async () => {
        try {
          const dados = await AsyncStorage.getItem(STORAGE_KEY);
          const lista: Registro[] = dados ? JSON.parse(dados) : [];

          setRegistros(Array.isArray(lista) ? lista : []);
        } catch (error) {
          console.error('Erro ao carregar registros:', error);
          setRegistros([]);
        }
      };

      carregarRegistros();
    }, [])
  );

  const dataHoje = new Date().toLocaleDateString('pt-BR');

  const registrosHoje = registros.filter(
    (item) => item.data === dataHoje
  );

  const receitaHoje = registrosHoje.reduce(
    (total, item) => total + (Number(item.receita) || 0),
    0
  );

  const despesasHoje = registrosHoje.reduce(
    (total, item) => total + (Number(item.despesas) || 0),
    0
  );

  const lucroHoje = registrosHoje.reduce(
    (total, item) => total + (Number(item.lucro) || 0),
    0
  );

  const kmHoje = registrosHoje.reduce(
    (total, item) => total + (Number(item.distancia) || 0),
    0
  );

  const uberHoje = registrosHoje.reduce(
    (total, item) => total + (Number(item.uber) || 0),
    0
  );

  const noventaENoveHoje = registrosHoje.reduce(
    (total, item) => total + (Number(item.noventaENove) || 0),
    0
  );

  const indriveHoje = registrosHoje.reduce(
    (total, item) => total + (Number(item.indrive) || 0),
    0
  );

  const ganhoPorKm = kmHoje > 0 ? receitaHoje / kmHoje : 0;

  const hoje = new Date();
  const diaSemana = hoje.getDay();

  const diaInicio = inicioSemana === 'Domingo' ? 0 : 1;

  const diferencaDias = (diaSemana - diaInicio + 7) % 7;

  const inicioPeriodo = new Date(
    hoje.getFullYear(),
    hoje.getMonth(),
    hoje.getDate() - diferencaDias
  );

  inicioPeriodo.setHours(0, 0, 0, 0);

  const receitaSemanal = registros.reduce((total, item) => {
    const dataRegistro = converterData(item.data);

    if (
      !Number.isNaN(dataRegistro.getTime()) &&
      dataRegistro >= inicioPeriodo &&
      dataRegistro <= hoje
    ) {
      return total + (Number(item.receita) || 0);
    }

    return total;
  }, 0);

  const valorFaltante = Math.max(metaSemanal - receitaSemanal, 0);

  const percentualMeta =
    metaSemanal > 0
      ? Math.min((receitaSemanal / metaSemanal) * 100, 100)
      : 0;


  const today = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });



  const handleRegister = () => {
    router.push('/registro');
  };

  const handleMetas = () => {
    router.push('/metas');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* CABEÇALHO */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>CONTROLE MOTORISTA</Text>
            <Text style={styles.greeting}>Olá, motorista!</Text>
            <Text style={styles.date}>{today}</Text>
          </View>

          <View style={styles.profile}>
            <Text style={styles.profileText}>CM</Text>
          </View>
        </View>

        {graficoAtivo && (
          <View style={styles.goalCard}>
            <View style={styles.goalHeader}>
              <Text style={styles.goalTitle}>
                PROGRESSO DA META SEMANAL
              </Text>

              <Pressable
                style={styles.goalSettingsButton}
                onPress={handleMetas}
              >
                <Text style={styles.goalSettingsIcon}>⚙</Text>
              </Pressable>
            </View>

            <View style={styles.goalGauge}>
              <View style={styles.goalGaugeInner}>
                <Text style={styles.goalPercentage}>
                  {percentualMeta.toFixed(0)}%
                </Text>
                <Text style={styles.goalCaption}>REALIZADO</Text>
              </View>
            </View>

            <View style={styles.goalProgressTrack}>
              <View
                style={[
                  styles.goalProgressFill,
                  { width: `${percentualMeta}%` },
                ]}
              />
            </View>

            <View style={styles.goalValues}>
              <View>
                <Text style={styles.goalLabel}>FATURADO</Text>
                <Text style={styles.goalValue}>
                  {formatMoney(receitaSemanal)}
                </Text>
              </View>

              <View style={styles.goalRight}>
                <Text style={styles.goalLabel}>META</Text>
                <Text style={styles.goalValue}>
                  {formatMoney(metaSemanal)}
                </Text>
              </View>
            </View>

            <View style={styles.goalRemaining}>
              <Text style={styles.goalRemainingLabel}>
                {valorFaltante > 0 ? 'FALTA PARA A META' : 'META ALCANÇADA!'}
              </Text>
              <Text style={styles.goalRemainingValue}>
                {formatMoney(valorFaltante)}
              </Text>
            </View>
          </View>
        )}

        {/* LUCRO PRINCIPAL */}
        <View style={styles.profitCard}>
          <Text style={styles.profitLabel}>
            LUCRO LÍQUIDO DE HOJE
          </Text>

          <Text style={styles.profitValue}>
            {formatMoney(lucroHoje)}
          </Text>

          <Text style={styles.profitDescription}>
            Sua receita menos todas as despesas
          </Text>

          <View style={styles.profitDivider} />

          <View style={styles.profitFooter}>
            <Text style={styles.profitFooterText}>
              Resultado diário
            </Text>
            <Text style={styles.profitFooterValue}>
              Aguardando registros
            </Text>
          </View>
        </View>

        {/* INDICADORES */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Resumo do dia
          </Text>
          <Text style={styles.sectionSubtitle}>
            Seus indicadores financeiros
          </Text>
        </View>

        <View style={styles.metricsGrid}>
          <MetricCard
            title="Receita bruta"
            value={formatMoney(receitaHoje)}
            subtitle="Todos os aplicativos"
            symbol="R$"
          />

          <MetricCard
            title="Despesas"
            value={formatMoney(despesasHoje)}
            subtitle="Custos do trabalho"
            symbol="−"
          />

          <MetricCard
            title="KM rodados"
            value={`${kmHoje.toLocaleString('pt-BR')} km`}
            subtitle="Distância do dia"
            symbol="↗"
          />

          <MetricCard
            title="Ganho por KM"
            value={formatMoney(ganhoPorKm)}
            subtitle="Receita / KM rodados"
            symbol="◎"
          />
        </View>

        {/* APLICATIVOS */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Ganhos por aplicativo
          </Text>
          <Text style={styles.sectionSubtitle}>
            Acompanhe cada plataforma separadamente
          </Text>
        </View>

        <View style={styles.appsCard}>
          <View style={styles.appRow}>
            <View style={styles.appIcon}>
              <Text style={styles.appIconText}>U</Text>
            </View>
            <Text style={styles.appName}>Uber</Text>
            <Text style={styles.appValue}>
              {formatMoney(uberHoje)}
            </Text>
          </View>

          <View style={styles.appDivider} />

          <View style={styles.appRow}>
            <View style={styles.appIcon}>
              <Text style={styles.appIconText}>99</Text>
            </View>
            <Text style={styles.appName}>99</Text>
            <Text style={styles.appValue}>
              {formatMoney(noventaENoveHoje)}
            </Text>
          </View>

          <View style={styles.appDivider} />

          <View style={styles.appRow}>
            <View style={styles.appIcon}>
              <Text style={styles.appIconText}>I</Text>
            </View>
            <Text style={styles.appName}>InDrive</Text>
            <Text style={styles.appValue}>
              {formatMoney(indriveHoje)}
            </Text>
          </View>
        </View>

        {/* BOTÃO DE REGISTRO */}
        <Pressable
          style={({ pressed }) => [
            styles.registerButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={handleRegister}
        >
          <Text style={styles.registerIcon}>+</Text>
          <Text style={styles.registerText}>
            Registrar meu dia de trabalho
          </Text>
        </Pressable>

        <Text style={styles.footer}>
          CONTROLE MOTORISTA • SUA GESTÃO FINANCEIRA
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1220',
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  metaButton: {
    backgroundColor: '#142B42',
    borderWidth: 1,
    borderColor: '#0284C7',
    borderRadius: 16,
    padding: 18,
    marginBottom: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  metaButtonTitle: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
  },

  metaButtonSubtitle: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 6,
  },

  metaButtonIcon: {
    color: '#38BDF8',
    fontSize: 25,
    fontWeight: '800',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  brand: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
    marginTop: 8,
  },
  date: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 5,
    textTransform: 'capitalize',
  },
  profile: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1E3A5F',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#38BDF8',
  },
  profileText: {
    color: '#38BDF8',
    fontWeight: '800',
    fontSize: 16,
  },
  profitCard: {
    backgroundColor: '#142B42',
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#24516F',
    marginBottom: 28,
  },
  profitLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  profitValue: {
    color: '#38BDF8',
    fontSize: 36,
    fontWeight: '800',
    marginTop: 12,
  },
  profitDescription: {
    color: '#AAB8C8',
    fontSize: 12,
    marginTop: 5,
  },
  profitDivider: {
    height: 1,
    backgroundColor: '#34516A',
    marginVertical: 18,
  },
  profitFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  profitFooterText: {
    color: '#CBD5E1',
    fontSize: 12,
  },
  profitFooterValue: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '700',
  },
  sectionHeader: {
    marginBottom: 15,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 5,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 28,
    gap: 12,
  },
  metricCard: {
    backgroundColor: '#172438',
    width: '48%',
    flexGrow: 1,
    minWidth: '45%',
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#26374D',
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metricSymbol: {
    color: '#38BDF8',
    fontSize: 18,
    fontWeight: '800',
  },
  metricTitle: {
    color: '#AAB8C8',
    fontSize: 11,
    fontWeight: '600',
  },
  metricValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 15,
  },
  metricSubtitle: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 6,
  },
  appsCard: {
    backgroundColor: '#172438',
    borderRadius: 15,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#26374D',
    marginBottom: 25,
  },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    gap: 12,
  },
  appIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#263B54',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appIconText: {
    color: '#38BDF8',
    fontWeight: '800',
    fontSize: 13,
  },
  appName: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
    flex: 1,
  },
  appValue: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  appDivider: {
    height: 1,
    backgroundColor: '#26374D',
  },
  registerButton: {
    backgroundColor: '#0284C7',
    borderRadius: 14,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  registerIcon: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '500',
  },
  registerText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  footer: {
    color: '#64748B',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 25,
    letterSpacing: 1,
  },
  goalCard: {
    backgroundColor: '#142B42',
    padding: 22,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#087EAD',
    marginBottom: 25,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 10,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },

  goalSettingsButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#263F59',
    borderWidth: 1,
    borderColor: '#38BDF8',
    alignItems: 'center',
    justifyContent: 'center',
  },

  goalSettingsIcon: {
    color: '#38BDF8',
    fontSize: 23,
    fontWeight: '800',
  },
  goalTitle: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.2,
    textAlign: 'center',
    },
  goalGauge: {
    width: 170,
    height: 170,
    borderRadius: 85,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#075985',
    borderWidth: 9,
    borderColor: '#38BDF8',
    elevation: 12,
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
  },
  goalGaugeInner: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#0B1220',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 5,
    borderColor: '#164E73',
  },
  goalPercentage: {
    color: '#38BDF8',
    fontSize: 38,
    fontWeight: '900',
  },
  goalCaption: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginTop: 4,
  },
  goalProgressTrack: {
    height: 13,
    backgroundColor: '#26374D',
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 25,
    marginBottom: 20,
  },
  goalProgressFill: {
    height: '100%',
    backgroundColor: '#38BDF8',
    borderRadius: 10,
  },
  goalValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  goalRight: {
    alignItems: 'flex-end',
  },
  goalLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  goalValue: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
    marginTop: 6,
  },
  goalRemaining: {
    backgroundColor: '#0B2033',
    borderRadius: 12,
    padding: 14,
    marginTop: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#164E73',
  },
  goalRemainingLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  goalRemainingValue: {
    color: '#38BDF8',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 6,
  },
});
