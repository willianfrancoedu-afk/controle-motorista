
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

const CHAVE_METAS = '@controle_motorista:metas';

export default function MetasScreen() {
  const [meta, setMeta] = useState('2500');
  const [inicioSemana, setInicioSemana] = useState('Segunda-feira');
  const [graficoAtivo, setGraficoAtivo] = useState(true);
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    const carregarMetas = async () => {
      try {
        const dados = await AsyncStorage.getItem(CHAVE_METAS);

        if (dados) {
          const configuracoes = JSON.parse(dados);
          setMeta(String(configuracoes.meta));
          setInicioSemana(configuracoes.inicioSemana);
          setGraficoAtivo(configuracoes.graficoAtivo);
        }
      } catch (error) {
        console.log('Erro ao carregar metas:', error);
      }
    };

    carregarMetas();
  }, []);

  const salvarMetas = async () => {
    const valorMeta = Number(meta.replace(',', '.'));

    if (!Number.isFinite(valorMeta) || valorMeta <= 0) {
      setMensagem('Digite um valor de meta válido.');
      return;
    }

    try {
      const configuracoes = {
        meta: valorMeta,
        inicioSemana,
        graficoAtivo,
      };

      await AsyncStorage.setItem(
        CHAVE_METAS,
        JSON.stringify(configuracoes)
      );

      setMensagem('Configurações salvas com sucesso!');
    } catch (error) {
      console.log('Erro ao salvar metas:', error);
      setMensagem('Não foi possível salvar as configurações.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.titulo}>Configuração de metas</Text>

        <Text style={styles.subtitulo}>
          Personalize seu objetivo semanal.
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>META DE FATURAMENTO SEMANAL</Text>

          <Text style={styles.simbolo}>R$</Text>

          <TextInput
            style={styles.input}
            value={meta}
            onChangeText={setMeta}
            keyboardType="decimal-pad"
            placeholder="2500"
            placeholderTextColor="#64748B"
          />

          <Text style={styles.ajuda}>
            Defina quanto deseja faturar durante a semana.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>INÍCIO DA SEMANA</Text>

          <View style={styles.opcoes}>
            {['Segunda-feira', 'Domingo'].map((dia) => (
              <Text
                key={dia}
                onPress={() => setInicioSemana(dia)}
                style={[
                  styles.opcao,
                  inicioSemana === dia && styles.opcaoSelecionada,
                ]}
              >
                {dia}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>GRÁFICO DE METAS</Text>

          <Text
            onPress={() => setGraficoAtivo(!graficoAtivo)}
            style={[
              styles.status,
              graficoAtivo ? styles.ativo : styles.inativo,
            ]}
          >
            {graficoAtivo ? '● Gráfico ativado' : '○ Gráfico desativado'}
          </Text>

          <Text style={styles.ajuda}>
            Toque para alterar a exibição do gráfico na tela Início.
          </Text>
        </View>

        <Pressable style={styles.botaoSalvar} onPress={salvarMetas}>
          <Text style={styles.textoBotao}>SALVAR CONFIGURAÇÕES</Text>
        </Pressable>

        {mensagem !== '' && (
          <Text style={styles.mensagem}>{mensagem}</Text>
        )}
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
    paddingBottom: 40,
  },
  titulo: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  subtitulo: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 8,
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#172438',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#26374D',
    marginBottom: 16,
  },
  label: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 18,
  },
  simbolo: {
    color: '#94A3B8',
    fontSize: 15,
  },
  input: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    borderBottomWidth: 1,
    borderBottomColor: '#38BDF8',
    paddingVertical: 10,
  },
  ajuda: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 12,
  },
  opcoes: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  opcao: {
    color: '#CBD5E1',
    backgroundColor: '#26374D',
    padding: 12,
    borderRadius: 10,
    overflow: 'hidden',
  },
  opcaoSelecionada: {
    color: '#FFFFFF',
    backgroundColor: '#0369A1',
  },
  status: {
    fontSize: 14,
    fontWeight: '800',
  },
  ativo: {
    color: '#38BDF8',
  },
  inativo: {
    color: '#94A3B8',
  },
  botaoSalvar: {
    backgroundColor: '#0284C7',
    padding: 18,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  mensagem: {
    color: '#38BDF8',
    textAlign: 'center',
    marginTop: 16,
    fontWeight: '700',
  },
});
