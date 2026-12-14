
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const STORAGE_KEY = '@controle_motorista:despesas';
const PAGAMENTOS_STORAGE_KEY = '@controle_motorista:pagamentos';

type Despesa = {
  id: string;
  descricao: string;
  categoria: string;
  valor: number;
  data: string;
  vencimento: string;
  periodicidade?: 'unica' | 'mensal' | 'anual';
  diaVencimento?: string;
  ativa?: boolean;
  status?: 'pendente' | 'pago';
  dataPagamento?: string;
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

const CATEGORIAS = [
  'Prestação do carro',
  'Seguro',
  'Manutenção',
  'Documentação',
  'Pneus',
  'Lavagem',
  'Outros',
];

function converterData(data: string): Date | null {
  const partes = data.split('/');

  if (partes.length !== 3) return null;

  const dia = Number(partes[0]);
  const mes = Number(partes[1]);
  const ano = Number(partes[2]);

  if (!dia || !mes || !ano) return null;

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

function formatMoney(value: number) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export default function DespesasScreen() {
  const [despesas, setDespesas] = useState<Despesa[]>([]);
  const [filtroDespesas, setFiltroDespesas] = useState<
    'todas' | 'pendentes' | 'pagas' | 'mensais' | 'anuais'
  >('todas');
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [categoria, setCategoria] = useState('Manutenção');
  const [data, setData] = useState(new Date().toLocaleDateString('pt-BR'));
  const [vencimento, setVencimento] = useState('');
  const [editandoPagamentoId, setEditandoPagamentoId] = useState<string | null>(null);
  const [edicaoDescricao, setEdicaoDescricao] = useState('');
  const [edicaoValor, setEdicaoValor] = useState('');
  const [edicaoData, setEdicaoData] = useState('');
  const [edicaoCompetencia, setEdicaoCompetencia] = useState('');

  const [periodicidade, setPeriodicidade] = useState<
    'unica' | 'mensal' | 'anual'
  >('unica');

  const [diaVencimento, setDiaVencimento] = useState('');

  const [editandoDespesaId, setEditandoDespesaId] = useState<string | null>(null);

  const [edicaoDespesaDescricao, setEdicaoDespesaDescricao] = useState('');
  const [edicaoDespesaValor, setEdicaoDespesaValor] = useState('');
  const [edicaoDespesaCategoria, setEdicaoDespesaCategoria] = useState('Manutenção');
  const [edicaoDespesaData, setEdicaoDespesaData] = useState('');
  const [edicaoDespesaVencimento, setEdicaoDespesaVencimento] = useState('');
  const [edicaoDespesaPeriodicidade, setEdicaoDespesaPeriodicidade] = useState<
    'unica' | 'mensal' | 'anual'
  >('unica');
  const [edicaoDespesaDiaVencimento, setEdicaoDespesaDiaVencimento] = useState('');

  const carregarDespesas = useCallback(async () => {
    try {
      const dados = await AsyncStorage.getItem(STORAGE_KEY);
      setDespesas(dados ? JSON.parse(dados) : []);
      const dadosPagamentos = await AsyncStorage.getItem(
        PAGAMENTOS_STORAGE_KEY
      );

      setPagamentos(
        dadosPagamentos ? JSON.parse(dadosPagamentos) : []
      );
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar as despesas.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarDespesas();
    }, [carregarDespesas])
  );

  const salvarDespesa = async () => {
    const valorNumerico = Number(valor.replace(',', '.'));

    if (!descricao.trim()) {
      Alert.alert('Atenção', 'Informe a descrição da despesa.');
      return;
    }

    if (!valor || !Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      Alert.alert('Atenção', 'Informe um valor válido.');
      return;
    }

    if (periodicidade !== 'unica') {
      const dia = Number(diaVencimento);

      if (!diaVencimento || !Number.isInteger(dia) || dia < 1 || dia > 31) {
        Alert.alert(
          'Atenção',
          'Informe um dia de vencimento entre 1 e 31.'
        );
        return;
      }
    }


    const novaDespesa: Despesa = {
      id: String(Date.now()),
      descricao: descricao.trim(),
      categoria,
      valor: valorNumerico,
      data,
      vencimento,
      periodicidade,
      diaVencimento,
      ativa: true,
    };

    const atualizadas = [novaDespesa, ...despesas];

    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(atualizadas));
      setDespesas(atualizadas);
      setDescricao('');
      setValor('');
      setVencimento('');
      setPeriodicidade('unica');
      setDiaVencimento('');
      Alert.alert('Sucesso', 'Despesa cadastrada!');
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar a despesa.');
    }
  };


  const iniciarEdicaoDespesa = (item: Despesa) => {
    setEditandoDespesaId(item.id);
    setEdicaoDespesaDescricao(item.descricao);
    setEdicaoDespesaValor(String(item.valor).replace('.', ','));
    setEdicaoDespesaCategoria(item.categoria);
    setEdicaoDespesaData(item.data);
    setEdicaoDespesaVencimento(item.vencimento || '');
    setEdicaoDespesaPeriodicidade(item.periodicidade || 'unica');
    setEdicaoDespesaDiaVencimento(item.diaVencimento || '');
  };

  const salvarEdicaoDespesa = async () => {
    if (!editandoDespesaId) return;

    const valorNumerico = Number(
      edicaoDespesaValor.replace(',', '.')
    );

    if (!edicaoDespesaDescricao.trim()) {
      Alert.alert('Atenção', 'Informe a descrição da despesa.');
      return;
    }

    if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      Alert.alert('Atenção', 'Informe um valor válido.');
      return;
    }

    if (edicaoDespesaPeriodicidade !== 'unica') {
      const dia = Number(edicaoDespesaDiaVencimento);

      if (
        !edicaoDespesaDiaVencimento ||
        !Number.isInteger(dia) ||
        dia < 1 ||
        dia > 31
      ) {
        Alert.alert(
          'Atenção',
          'Informe um dia de vencimento entre 1 e 31.'
        );
        return;
      }
    }

    const atualizadas = despesas.map(item =>
      item.id === editandoDespesaId
        ? {
          ...item,
          descricao: edicaoDespesaDescricao.trim(),
          categoria: edicaoDespesaCategoria,
          valor: valorNumerico,
          data: edicaoDespesaData,
          vencimento: edicaoDespesaVencimento,
          periodicidade: edicaoDespesaPeriodicidade,
          diaVencimento:
            edicaoDespesaPeriodicidade === 'unica'
              ? ''
              : edicaoDespesaDiaVencimento,
        }
        : item
    );

    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(atualizadas)
      );

      setDespesas(atualizadas);
      setEditandoDespesaId(null);

      Alert.alert('Sucesso', 'Despesa atualizada!');
    } catch {
      Alert.alert('Erro', 'Não foi possível atualizar a despesa.');
    }
  };

  const excluirDespesa = (id: string) => {
    Alert.alert('Excluir despesa', 'Deseja realmente excluir este lançamento?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          const atualizadas = despesas.filter(item => item.id !== id);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(atualizadas));
          setDespesas(atualizadas);
        },
      },
    ]);
  };

  const marcarComoPaga = async (id: string) => {
    const despesa = despesas.find(item => item.id === id);

    if (!despesa) return;

    const hoje = new Date();
    const dataPagamento = hoje.toLocaleDateString('pt-BR');

    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const ano = hoje.getFullYear();

    const competencia =
      despesa.periodicidade === 'mensal'
        ? `${mes}/${ano}`
        : despesa.periodicidade === 'anual'
          ? String(ano)
          : 'unica';

    const jaPago = pagamentos.some(
      item =>
        item.despesaId === id &&
        item.competencia === competencia
    );

    if (jaPago) {
      Alert.alert(
        'Pagamento já registrado',
        'Já existe um pagamento registrado para esta competência.'
      );
      return;
    }

    const novoPagamento: Pagamento = {
      id: String(Date.now()),
      despesaId: despesa.id,
      descricao: despesa.descricao,
      categoria: despesa.categoria,
      valor: despesa.valor,
      dataPagamento,
      competencia,
    };

    const atualizados = [novoPagamento, ...pagamentos];

    try {
      await AsyncStorage.setItem(
        PAGAMENTOS_STORAGE_KEY,
        JSON.stringify(atualizados)
      );

      setPagamentos(atualizados);

      Alert.alert('Sucesso', 'Pagamento registrado!');
    } catch {
      Alert.alert('Erro', 'Não foi possível registrar o pagamento.');
    }
  };

  const excluirPagamento = (id: string) => {
    Alert.alert(
      'Excluir pagamento',
      'Deseja realmente excluir este pagamento? O valor será devolvido ao cálculo do lucro.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            const atualizados = pagamentos.filter(
              item => item.id !== id
            );

            try {
              await AsyncStorage.setItem(
                PAGAMENTOS_STORAGE_KEY,
                JSON.stringify(atualizados)
              );

              setPagamentos(atualizados);

              Alert.alert('Sucesso', 'Pagamento excluído!');
            } catch {
              Alert.alert('Erro', 'Não foi possível excluir o pagamento.');
            }
          },
        },
      ]
    );
  };

  const iniciarEdicaoPagamento = (item: Pagamento) => {
    setEditandoPagamentoId(item.id);
    setEdicaoDescricao(item.descricao);
    setEdicaoValor(String(item.valor).replace('.', ','));
    setEdicaoData(item.dataPagamento);
    setEdicaoCompetencia(item.competencia);
  };

  const salvarEdicaoPagamento = async () => {
    if (!editandoPagamentoId) return;

    const valorNumerico = Number(
      edicaoValor.replace(',', '.')
    );

    if (!edicaoDescricao.trim()) {
      Alert.alert('Atenção', 'Informe a descrição.');
      return;
    }

    if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      Alert.alert('Atenção', 'Informe um valor válido.');
      return;
    }

    const novaData = converterData(edicaoData);

    if (!novaData) {
      Alert.alert('Atenção', 'Informe uma data válida no formato DD/MM/AAAA.');
      return;
    }

    if (!edicaoCompetencia.trim()) {
      Alert.alert('Atenção', 'Informe a competência.');
      return;
    }

    const atualizados = pagamentos.map(item =>
      item.id === editandoPagamentoId
        ? {
          ...item,
          descricao: edicaoDescricao.trim(),
          valor: valorNumerico,
          dataPagamento: edicaoData,
          competencia: edicaoCompetencia.trim(),
        }
        : item
    );

    try {
      await AsyncStorage.setItem(
        PAGAMENTOS_STORAGE_KEY,
        JSON.stringify(atualizados)
      );

      setPagamentos(atualizados);
      setEditandoPagamentoId(null);

      Alert.alert('Sucesso', 'Pagamento atualizado!');
    } catch {
      Alert.alert('Erro', 'Não foi possível atualizar o pagamento.');
    }
  };

  const totalDespesas = despesas.reduce((total, item) => total + item.valor, 0);

  const buscarPagamentoAtual = (despesa: Despesa) => {
    const hoje = new Date();

    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const ano = hoje.getFullYear();

    const competencia =
      despesa.periodicidade === 'mensal'
        ? `${mes}/${ano}`
        : despesa.periodicidade === 'anual'
          ? String(ano)
          : 'unica';

    return pagamentos.find(
      pagamento =>
        pagamento.despesaId === despesa.id &&
        pagamento.competencia === competencia
    );
  };

  const despesasFiltradas = despesas.filter(item => {

    switch (filtroDespesas) {
      case 'pendentes':
        return !buscarPagamentoAtual(item);

      case 'pagas':
        return !!buscarPagamentoAtual(item);

      case 'mensais':
        return item.periodicidade === 'mensal';

      case 'anuais':
        return item.periodicidade === 'anual';

      default:
        return true;
    }
  });

  const totalDespesasPagas = despesas
    .filter(item => !!buscarPagamentoAtual(item))
    .reduce((total, item) => total + item.valor, 0);

  const totalDespesasPendentes = despesas
    .filter(item => !buscarPagamentoAtual(item))
    .reduce((total, item) => total + item.valor, 0);

  const totalDespesasMensais = despesas
    .filter(item => item.periodicidade === 'mensal')
    .reduce((total, item) => total + item.valor, 0);

  const totalDespesasAnuais = despesas
    .filter(item => item.periodicidade === 'anual')
    .reduce((total, item) => total + item.valor, 0);

  const despesasPorCategoria = CATEGORIAS.map(categoria => ({
    categoria,
    total: despesas
      .filter(item => item.categoria === categoria)
      .reduce((total, item) => total + item.valor, 0),
  })).filter(item => item.total > 0);

  const maiorDespesaCategoria = Math.max(
    ...despesasPorCategoria.map(item => item.total),
    0
  );

  const totalDespesasCategorias = despesasPorCategoria.reduce(
    (total, item) => total + item.total,
    0
  );

  const hoje = new Date();
  const mesAtual = String(hoje.getMonth() + 1).padStart(2, '0');
  const anoAtual = String(hoje.getFullYear());

  const pagamentosDoMes = pagamentos.filter(item => {
    const partes = item.dataPagamento.split('/');

    return partes[1] === mesAtual && partes[2] === anoAtual;
  });

  const gastosPorCategoriaMes = CATEGORIAS.map(categoria => ({
    categoria,
    total: pagamentosDoMes
      .filter(item => item.categoria === categoria)
      .reduce((total, item) => total + item.valor, 0),
  })).filter(item => item.total > 0);

  const totalPagoMes = gastosPorCategoriaMes.reduce(
    (total, item) => total + item.total,
    0
  );

  const maiorDespesaMes = gastosPorCategoriaMes.reduce(
    (maior, item) => item.total > maior.total ? item : maior,
    { categoria: '', total: 0 }
  );

  const percentualMaiorDespesa = totalPagoMes > 0
    ? (maiorDespesaMes.total / totalPagoMes) * 100
    : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Despesas</Text>
        <Text style={styles.subtitle}>Controle os custos do seu veículo</Text>

        <View
          style={{
            backgroundColor: '#172033',
            borderWidth: 1,
            borderColor: '#F59E0B',
            borderRadius: 14,
            padding: 16,
            marginBottom: 16,
          }}
        >
          <Text style={{ color: '#F59E0B', fontSize: 14, fontWeight: 'bold' }}>
            MAIOR DESPESA DO MÊS
          </Text>

          {maiorDespesaMes.total > 0 ? (
            <>
              <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: 'bold', marginTop: 10 }}>
                {maiorDespesaMes.categoria}
              </Text>

              <Text style={{ color: '#F59E0B', fontSize: 26, fontWeight: 'bold', marginTop: 5 }}>
                {formatMoney(maiorDespesaMes.total)}
              </Text>

              <Text style={{ color: '#CBD5E1', fontSize: 13, marginTop: 5 }}>
                Representa {percentualMaiorDespesa.toFixed(1)}% dos pagamentos deste mês.
              </Text>
            </>
          ) : (
            <Text style={{ color: '#CBD5E1', marginTop: 10 }}>
              Nenhum pagamento registrado neste mês.
            </Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Resumo financeiro</Text>

          <View style={styles.categories}>
            <View style={{ flex: 1, minWidth: '45%', backgroundColor: '#0B1220', padding: 12, borderRadius: 10 }}>
              <Text style={styles.label}>Despesas pagas</Text>
              <Text style={{ color: '#22C55E', fontSize: 18, fontWeight: 'bold' }}>
                {formatMoney(totalDespesasPagas)}
              </Text>
            </View>

            <View style={{ flex: 1, minWidth: '45%', backgroundColor: '#0B1220', padding: 12, borderRadius: 10 }}>
              <Text style={styles.label}>Despesas pendentes</Text>
              <Text style={{ color: '#F87171', fontSize: 18, fontWeight: 'bold' }}>
                {formatMoney(totalDespesasPendentes)}
              </Text>
            </View>

            <View style={{ flex: 1, minWidth: '45%', backgroundColor: '#0B1220', padding: 12, borderRadius: 10 }}>
              <Text style={styles.label}>Despesas mensais</Text>
              <Text style={{ color: '#38BDF8', fontSize: 18, fontWeight: 'bold' }}>
                {formatMoney(totalDespesasMensais)}
              </Text>
            </View>

            <View style={{ flex: 1, minWidth: '45%', backgroundColor: '#0B1220', padding: 12, borderRadius: 10 }}>
              <Text style={styles.label}>Despesas anuais</Text>
              <Text style={{ color: '#A78BFA', fontSize: 18, fontWeight: 'bold' }}>
                {formatMoney(totalDespesasAnuais)}
              </Text>
            </View>
          </View>
        </View>


        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Gastos por categoria
          </Text>

          {despesasPorCategoria.length === 0 ? (
            <Text style={styles.label}>
              Nenhuma despesa cadastrada para exibir.
            </Text>
          ) : (
            despesasPorCategoria.map(item => (
              <View key={item.categoria} style={{ marginBottom: 18 }}>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginBottom: 7,
                  }}
                >
                  <Text style={styles.label}>{item.categoria}</Text>

                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>
                      {formatMoney(item.total)}
                    </Text>

                    <Text style={{ color: '#38BDF8', fontSize: 12 }}>
                      {totalDespesasCategorias > 0
                        ? `${((item.total / totalDespesasCategorias) * 100).toFixed(1)}%`
                        : '0%'}
                    </Text>
                  </View>
                </View>

                <View
                  style={{
                    height: 10,
                    backgroundColor: '#1E293B',
                    borderRadius: 10,
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      width: `${(item.total / maiorDespesaCategoria) * 100}%`,
                      height: '100%',
                      backgroundColor: '#38BDF8',
                      borderRadius: 10,
                    }}
                  />
                </View>
              </View>
            ))
          )}
        </View>


        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total de despesas cadastradas</Text>
          <Text style={styles.totalValue}>{formatMoney(totalDespesas)}</Text>
          <Text style={styles.totalInfo}>{despesas.length} lançamento(s)</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Nova despesa</Text>

          <Text style={styles.label}>Descrição</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex.: Troca de óleo"
            placeholderTextColor="#64748B"
            value={descricao}
            onChangeText={setDescricao}
          />

          <Text style={styles.label}>Categoria</Text>
          <View style={styles.categories}>
            {CATEGORIAS.map(item => (
              <Pressable
                key={item}
                onPress={() => setCategoria(item)}
                style={[
                  styles.categoryButton,
                  categoria === item && styles.categorySelected,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    categoria === item && styles.categoryTextSelected,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Valor (R$)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex.: 250,00"
            placeholderTextColor="#64748B"
            keyboardType="decimal-pad"
            value={valor}
            onChangeText={setValor}
          />

          <Text style={styles.label}>Data da despesa</Text>
          <TextInput
            style={styles.input}
            placeholder="DD/MM/AAAA"
            placeholderTextColor="#64748B"
            value={data}
            onChangeText={setData}
          />

          <Text style={styles.label}>Vencimento (opcional)</Text>
          <TextInput
            style={styles.input}
            placeholder="DD/MM/AAAA"
            placeholderTextColor="#64748B"
            value={vencimento}
            onChangeText={setVencimento}
          />


          <Text style={styles.label}>Periodicidade</Text>

          <View style={styles.categories}>
            {[
              { label: 'Única', value: 'unica' },
              { label: 'Mensal', value: 'mensal' },
              { label: 'Anual', value: 'anual' },
            ].map(item => (
              <Pressable
                key={item.value}
                onPress={() => setPeriodicidade(item.value as 'unica' | 'mensal' | 'anual')}
                style={[
                  styles.categoryButton,
                  periodicidade === item.value && styles.categorySelected,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    periodicidade === item.value && styles.categoryTextSelected,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {periodicidade !== 'unica' && (
            <>
              <Text style={styles.label}>Dia do vencimento (1 a 31)</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex.: 10"
                placeholderTextColor="#64748B"
                keyboardType="number-pad"
                value={diaVencimento}
                onChangeText={setDiaVencimento}
                maxLength={2}
              />
            </>
          )}


          <Pressable style={styles.saveButton} onPress={salvarDespesa}>
            <Text style={styles.saveButtonText}>Salvar despesa</Text>
          </Pressable>
        </View>
        <Text style={styles.sectionTitle}>Histórico de pagamentos</Text>

        {pagamentos.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Nenhum pagamento registrado ainda.
            </Text>
          </View>
        ) : (
          pagamentos.map(item => (
            <View key={item.id} style={styles.expenseCard}>

              {editandoPagamentoId === item.id ? (
                <View style={{ gap: 10 }}>
                  <TextInput
                    style={styles.input}
                    placeholder="Descrição"
                    placeholderTextColor="#94A3B8"
                    value={edicaoDescricao}
                    onChangeText={setEdicaoDescricao}
                  />

                  <TextInput
                    style={styles.input}
                    placeholder="Valor"
                    placeholderTextColor="#94A3B8"
                    keyboardType="decimal-pad"
                    value={edicaoValor}
                    onChangeText={setEdicaoValor}
                  />

                  <TextInput
                    style={styles.input}
                    placeholder="Data do pagamento (DD/MM/AAAA)"
                    placeholderTextColor="#94A3B8"
                    value={edicaoData}
                    onChangeText={setEdicaoData}
                  />

                  <TextInput
                    style={styles.input}
                    placeholder="Competência (ex.: 12/2026)"
                    placeholderTextColor="#94A3B8"
                    value={edicaoCompetencia}
                    onChangeText={setEdicaoCompetencia}
                  />

                  <Pressable
                    style={styles.saveButton}
                    onPress={salvarEdicaoPagamento}
                  >
                    <Text style={styles.saveButtonText}>
                      Salvar alterações
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.deleteButton}
                    onPress={() => setEditandoPagamentoId(null)}
                  >
                    <Text style={styles.deleteButtonText}>
                      Cancelar edição
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <>
                  <Text style={styles.expenseName}>
                    {item.descricao}
                  </Text>

                  <Text style={styles.expenseValue}>
                    {formatMoney(item.valor)}
                  </Text>

                  <Text style={styles.expenseDate}>
                    Competência: {item.competencia}
                  </Text>

                  <Text style={styles.expenseDate}>
                    Pago em: {item.dataPagamento}
                  </Text>

                  <Pressable
                    style={styles.deleteButton}
                    onPress={() => iniciarEdicaoPagamento(item)}
                  >
                    <Text style={styles.deleteButtonText}>
                      Editar pagamento
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.deleteButton}
                    onPress={() => excluirPagamento(item.id)}
                  >
                    <Text style={styles.deleteButtonText}>
                      Excluir pagamento
                    </Text>
                  </Pressable>
                </>
              )}

            </View>
          ))
        )}

        <Text style={styles.sectionTitle}>Despesas cadastradas</Text>

        <View style={styles.categories}>
          {[
            { label: 'Todas', value: 'todas' },
            { label: 'Pendentes', value: 'pendentes' },
            { label: 'Pagas', value: 'pagas' },
            { label: 'Mensais', value: 'mensais' },
            { label: 'Anuais', value: 'anuais' },
          ].map(opcao => (
            <Pressable
              key={opcao.value}
              onPress={() =>
                setFiltroDespesas(
                  opcao.value as
                  | 'todas'
                  | 'pendentes'
                  | 'pagas'
                  | 'mensais'
                  | 'anuais'
                )
              }
              style={[
                styles.categoryButton,
                filtroDespesas === opcao.value &&
                styles.categorySelected,
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  filtroDespesas === opcao.value &&
                  styles.categoryTextSelected,
                ]}
              >
                {opcao.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {despesas.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Nenhuma despesa cadastrada ainda.
            </Text>
          </View>
        ) : (

          despesasFiltradas.map(item => (
            <View key={item.id} style={styles.expenseCard}>

              {editandoDespesaId === item.id ? (
                <View style={{ gap: 10 }}>
                  <Text style={styles.label}>Descrição</Text>
                  <TextInput
                    style={styles.input}
                    value={edicaoDespesaDescricao}
                    onChangeText={setEdicaoDespesaDescricao}
                    placeholder="Descrição da despesa"
                    placeholderTextColor="#64748B"
                  />

                  <Text style={styles.label}>Categoria</Text>
                  <View style={styles.categories}>
                    {CATEGORIAS.map(categoriaItem => (
                      <Pressable
                        key={categoriaItem}
                        onPress={() => setEdicaoDespesaCategoria(categoriaItem)}
                        style={[
                          styles.categoryButton,
                          edicaoDespesaCategoria === categoriaItem &&
                          styles.categorySelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.categoryText,
                            edicaoDespesaCategoria === categoriaItem &&
                            styles.categoryTextSelected,
                          ]}
                        >
                          {categoriaItem}
                        </Text>
                      </Pressable>
                    ))}
                  </View>

                  <Text style={styles.label}>Valor (R$)</Text>
                  <TextInput
                    style={styles.input}
                    value={edicaoDespesaValor}
                    onChangeText={setEdicaoDespesaValor}
                    keyboardType="decimal-pad"
                    placeholder="Ex.: 250,00"
                    placeholderTextColor="#64748B"
                  />

                  <Text style={styles.label}>Data da despesa</Text>
                  <TextInput
                    style={styles.input}
                    value={edicaoDespesaData}
                    onChangeText={setEdicaoDespesaData}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor="#64748B"
                  />

                  <Text style={styles.label}>Vencimento</Text>
                  <TextInput
                    style={styles.input}
                    value={edicaoDespesaVencimento}
                    onChangeText={setEdicaoDespesaVencimento}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor="#64748B"
                  />

                  <Text style={styles.label}>Periodicidade</Text>
                  <View style={styles.categories}>
                    {[
                      { label: 'Única', value: 'unica' },
                      { label: 'Mensal', value: 'mensal' },
                      { label: 'Anual', value: 'anual' },
                    ].map(opcao => (
                      <Pressable
                        key={opcao.value}
                        onPress={() =>
                          setEdicaoDespesaPeriodicidade(
                            opcao.value as 'unica' | 'mensal' | 'anual'
                          )
                        }
                        style={[
                          styles.categoryButton,
                          edicaoDespesaPeriodicidade === opcao.value &&
                          styles.categorySelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.categoryText,
                            edicaoDespesaPeriodicidade === opcao.value &&
                            styles.categoryTextSelected,
                          ]}
                        >
                          {opcao.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>

                  {edicaoDespesaPeriodicidade !== 'unica' && (
                    <>
                      <Text style={styles.label}>Dia do vencimento (1 a 31)</Text>
                      <TextInput
                        style={styles.input}
                        value={edicaoDespesaDiaVencimento}
                        onChangeText={setEdicaoDespesaDiaVencimento}
                        keyboardType="number-pad"
                        maxLength={2}
                        placeholder="Ex.: 10"
                        placeholderTextColor="#64748B"
                      />
                    </>
                  )}

                  <Pressable
                    style={styles.saveButton}
                    onPress={salvarEdicaoDespesa}
                  >
                    <Text style={styles.saveButtonText}>
                      Salvar alterações
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.deleteButton}
                    onPress={() => setEditandoDespesaId(null)}
                  >
                    <Text style={styles.deleteButtonText}>
                      Cancelar edição
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <>
                  <View style={styles.expenseHeader}>
                    <Text style={styles.expenseName}>{item.descricao}</Text>
                    <Text style={styles.expenseValue}>
                      {formatMoney(item.valor)}
                    </Text>
                  </View>

                  <Text style={styles.expenseCategory}>
                    {item.categoria}
                  </Text>

                  <Text style={styles.expenseDate}>
                    Status: {buscarPagamentoAtual(item) ? 'Paga' : 'Pendente'}
                  </Text>

                  {buscarPagamentoAtual(item) ? (
                    <Text style={styles.expenseDate}>
                      Pago em: {buscarPagamentoAtual(item)?.dataPagamento}
                    </Text>
                  ) : (
                    <Pressable
                      style={styles.payButton}
                      onPress={() => marcarComoPaga(item.id)}
                    >
                      <Text style={styles.payText}>Registrar pagamento</Text>
                    </Pressable>
                  )}

                  <Text style={styles.expenseDate}>
                    Data: {item.data}
                  </Text>

                  {item.vencimento ? (
                    <Text style={styles.expenseDate}>
                      Vencimento: {item.vencimento}
                    </Text>
                  ) : null}

                  <Text style={styles.expenseDate}>
                    Status: {item.status === 'pago' ? 'Paga' : 'Pendente'}
                  </Text>

                  {item.status === 'pago' && item.dataPagamento ? (
                    <Text style={styles.expenseDate}>
                      Pago em: {item.dataPagamento}
                    </Text>
                  ) : null}

                  {item.status !== 'pago' ? (
                    <Pressable
                      style={styles.payButton}
                      onPress={() => marcarComoPaga(item.id)}
                    >
                      <Text style={styles.payText}>Marcar como paga</Text>
                    </Pressable>
                  ) : null}

                  <Pressable
                    style={styles.deleteButton}
                    onPress={() => iniciarEdicaoDespesa(item)}
                  >
                    <Text style={styles.deleteButtonText}>
                      Editar despesa
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.deleteButton}
                    onPress={() => excluirDespesa(item.id)}
                  >
                    <Text style={styles.deleteText}>Excluir despesa</Text>
                  </Pressable>
                </>
              )}

            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B1220' },
  container: { padding: 20, paddingBottom: 40 },
  title: { color: '#F8FAFC', fontSize: 28, fontWeight: 'bold' },
  subtitle: { color: '#94A3B8', fontSize: 14, marginTop: 5, marginBottom: 20 },
  totalCard: {
    backgroundColor: '#13243A',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1E3A5F',
  },
  totalLabel: { color: '#94A3B8', fontSize: 13 },
  totalValue: { color: '#38BDF8', fontSize: 28, fontWeight: 'bold', marginTop: 8 },
  totalInfo: { color: '#94A3B8', fontSize: 12, marginTop: 5 },
  card: {
    backgroundColor: '#111C2E',
    borderRadius: 16,
    padding: 18,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#26364D',
  },
  sectionTitle: { color: '#F8FAFC', fontSize: 19, fontWeight: 'bold', marginBottom: 15 },
  label: { color: '#CBD5E1', fontSize: 13, marginBottom: 7, marginTop: 13 },
  input: {
    backgroundColor: '#0B1220',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    padding: 13,
    color: '#F8FAFC',
    fontSize: 15,
  },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryButton: {
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 20,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  categorySelected: { backgroundColor: '#164E63', borderColor: '#38BDF8' },
  categoryText: { color: '#CBD5E1', fontSize: 12 },
  categoryTextSelected: { color: '#7DD3FC', fontWeight: 'bold' },
  saveButton: {
    backgroundColor: '#0284C7',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginTop: 22,
  },
  saveButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
  emptyCard: {
    backgroundColor: '#111C2E',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#26364D',
  },
  emptyText: { color: '#94A3B8', textAlign: 'center' },
  expenseCard: {
    backgroundColor: '#111C2E',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#26364D',
  },
  expenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  expenseName: { color: '#F8FAFC', fontSize: 15, fontWeight: 'bold', flex: 1 },
  expenseValue: { color: '#38BDF8', fontSize: 16, fontWeight: 'bold' },
  expenseCategory: { color: '#7DD3FC', fontSize: 12, marginTop: 8 },
  expenseDate: { color: '#94A3B8', fontSize: 12, marginTop: 5 },
  deleteButton: { alignSelf: 'flex-start', marginTop: 12, paddingVertical: 7 },
  deleteText: { color: '#F87171', fontSize: 13, fontWeight: 'bold' },

  deleteButtonText: {
    color: '#F87171',
    fontSize: 13,
    fontWeight: '800',
  },

  payButton: {
    backgroundColor: '#0E7490',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 12,
  },

  payText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },

});
