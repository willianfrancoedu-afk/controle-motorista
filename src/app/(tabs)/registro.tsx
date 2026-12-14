
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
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

const STORAGE_KEY = '@controle_motorista:registros';

const numberValue = (value: string) =>
  Number(value.replace(',', '.')) || 0;

const money = (value: number) =>
  value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  
function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'decimal-pad',
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: 'decimal-pad' | 'default';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#64748B"
        keyboardType={keyboardType}
      />
    </View>
  );
}

export default function RegistroScreen() {
  const router = useRouter();

  const today = new Date().toLocaleDateString('pt-BR');

  const [data, setData] = useState(today);
  const [kmInicial, setKmInicial] = useState('');
  const [kmFinal, setKmFinal] = useState('');
  const [consumo, setConsumo] = useState('');
  const [precoLitro, setPrecoLitro] = useState('');
  const [uber, setUber] = useState('');
  const [noventaENove, setNoventaENove] = useState('');
  const [indrive, setIndrive] = useState('');
  const [outrasDespesas, setOutrasDespesas] = useState('');

  // CÁLCULOS AUTOMÁTICOS

  const distancia = Math.max(
    0,
    numberValue(kmFinal) - numberValue(kmInicial)
  );

  const litros = numberValue(consumo) > 0
    ? distancia / numberValue(consumo)
    : 0;

  const custoCombustivel = litros * numberValue(precoLitro);

  const receita =
    numberValue(uber) +
    numberValue(noventaENove) +
    numberValue(indrive);

  const despesas =
    custoCombustivel + numberValue(outrasDespesas);

  const lucro = receita - despesas;

  const ganhoPorKm =
    distancia > 0 ? receita / distancia : 0;


const handleSave = async () => {
  if (!data || !kmInicial || !kmFinal) {
    Alert.alert(
      'Dados incompletos',
      'Preencha a data e os quilômetros inicial e final.'
    );
    return;
  }

  if (numberValue(kmFinal) < numberValue(kmInicial)) {
    Alert.alert(
      'Verifique os quilômetros',
      'O KM final não pode ser menor que o KM inicial.'
    );
    return;
  }

  if (numberValue(consumo) <= 0 || numberValue(precoLitro) <= 0) {
    Alert.alert(
      'Dados do combustível',
      'Informe o consumo do veículo e o preço por litro.'
    );
    return;
  }

  const novoRegistro = {
    id: `${Date.now()}`,
    data,
    kmInicial: numberValue(kmInicial),
    kmFinal: numberValue(kmFinal),
    distancia,
    consumo: numberValue(consumo),
    precoLitro: numberValue(precoLitro),
    litros,
    custoCombustivel,
    uber: numberValue(uber),
    noventaENove: numberValue(noventaENove),
    indrive: numberValue(indrive),
    receita,
    outrasDespesas: numberValue(outrasDespesas),
    despesas,
    lucro,
    ganhoPorKm,
  };

  try {
    const dadosSalvos = await AsyncStorage.getItem(STORAGE_KEY);
    const registros = dadosSalvos ? JSON.parse(dadosSalvos) : [];

    registros.push(novoRegistro);

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(registros)
    );

    Alert.alert(
      'Registro salvo!',
      `Seu dia de trabalho foi armazenado.\n\n` +
      `Distância: ${distancia.toFixed(1)} km\n` +
      `Receita: ${money(receita)}\n` +
      `Despesas: ${money(despesas)}\n` +
      `Lucro líquido: ${money(lucro)}`
    );
  } catch (error) {
    Alert.alert(
      'Erro ao salvar',
      'Não foi possível guardar seu registro. Tente novamente.'
    );
    console.error(error);
  }
};


  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹ Voltar ao painel</Text>
        </Pressable>

        <Text style={styles.brand}>CONTROLE MOTORISTA</Text>
        <Text style={styles.title}>Registro diário</Text>
        <Text style={styles.subtitle}>
          Informe os dados do seu expediente
        </Text>

        {/* DATA */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            01. Informações do trabalho
          </Text>

          <Field
            label="Data do trabalho"
            value={data}
            onChangeText={setData}
            placeholder="DD/MM/AAAA"
            keyboardType="default"
          />

          <View style={styles.row}>
            <View style={styles.half}>
              <Field
                label="KM inicial"
                value={kmInicial}
                onChangeText={setKmInicial}
                placeholder="Ex: 150000"
              />
            </View>

            <View style={styles.half}>
              <Field
                label="KM final"
                value={kmFinal}
                onChangeText={setKmFinal}
                placeholder="Ex: 150180"
              />
            </View>
          </View>

          <View style={styles.resultBox}>
            <Text style={styles.resultLabel}>
              TOTAL DE KM RODADOS
            </Text>
            <Text style={styles.resultValue}>
              {distancia.toFixed(1)} km
            </Text>
          </View>
        </View>

        {/* COMBUSTÍVEL */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            02. Combustível
          </Text>

          <Field
            label="Consumo médio do veículo (km/L)"
            value={consumo}
            onChangeText={setConsumo}
            placeholder="Ex: 9,5"
          />

          <Field
            label="Preço do combustível por litro (R$)"
            value={precoLitro}
            onChangeText={setPrecoLitro}
            placeholder="Ex: 3,80"
          />

          <View style={styles.fuelBox}>
            <View style={styles.resultLine}>
              <Text style={styles.resultLabel}>
                Litros estimados
              </Text>
              <Text style={styles.resultWhite}>
                {litros.toFixed(2)} L
              </Text>
            </View>

            <View style={styles.resultLine}>
              <Text style={styles.resultLabel}>
                Custo estimado
              </Text>
              <Text style={styles.resultHighlight}>
                {money(custoCombustivel)}
              </Text>
            </View>
          </View>
        </View>

        {/* RECEITAS */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            03. Receita por aplicativo
          </Text>

          <Field
            label="Uber (R$)"
            value={uber}
            onChangeText={setUber}
            placeholder="0,00"
          />

          <Field
            label="99 (R$)"
            value={noventaENove}
            onChangeText={setNoventaENove}
            placeholder="0,00"
          />

          <Field
            label="InDrive (R$)"
            value={indrive}
            onChangeText={setIndrive}
            placeholder="0,00"
          />

          <View style={styles.resultBox}>
            <Text style={styles.resultLabel}>
              RECEITA BRUTA TOTAL
            </Text>
            <Text style={styles.resultValue}>
              {money(receita)}
            </Text>
          </View>
        </View>

        {/* DESPESAS */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            04. Outras despesas
          </Text>

          <Field
            label="Estacionamento, pedágio e outros (R$)"
            value={outrasDespesas}
            onChangeText={setOutrasDespesas}
            placeholder="0,00"
          />
        </View>

        {/* RESULTADO */}

        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>
            RESULTADO DO EXPEDIENTE
          </Text>

          <View style={styles.resultLine}>
            <Text style={styles.resultLabel}>
              Receita bruta
            </Text>
            <Text style={styles.resultWhite}>
              {money(receita)}
            </Text>
          </View>

          <View style={styles.resultLine}>
            <Text style={styles.resultLabel}>
              Combustível
            </Text>
            <Text style={styles.expenseValue}>
              - {money(custoCombustivel)}
            </Text>
          </View>

          <View style={styles.resultLine}>
            <Text style={styles.resultLabel}>
              Outras despesas
            </Text>
            <Text style={styles.expenseValue}>
              - {money(numberValue(outrasDespesas))}
            </Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.resultLabel}>
            LUCRO LÍQUIDO ESTIMADO
          </Text>

          <Text style={[
            styles.finalValue,
            { color: lucro >= 0 ? '#22C55E' : '#F87171' }
          ]}>
            {money(lucro)}
          </Text>

          <View style={styles.resultLine}>
            <Text style={styles.resultLabel}>
              Ganho bruto por KM
            </Text>
            <Text style={styles.resultHighlight}>
              {money(ganhoPorKm)}
            </Text>
          </View>
        </View>

        <Pressable
          style={styles.saveButton}
          onPress={handleSave}
        >
          <Text style={styles.saveButtonText}>
            Salvar registro
          </Text>
        </Pressable>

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
    backgroundColor: '#0B1220',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  backButton: {
    marginBottom: 22,
  },
  backText: {
    color: '#38BDF8',
    fontSize: 15,
    fontWeight: '700',
  },
  brand: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '800',
    marginTop: 8,
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 6,
    marginBottom: 28,
  },
  section: {
    marginBottom: 27,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 17,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#172438',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 11,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: '#FFFFFF',
    fontSize: 15,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
  },
  resultBox: {
    backgroundColor: '#142B42',
    borderRadius: 12,
    padding: 17,
    borderWidth: 1,
    borderColor: '#24516F',
    marginTop: 5,
  },
  resultLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  resultValue: {
    color: '#38BDF8',
    fontSize: 23,
    fontWeight: '800',
    marginTop: 9,
  },
  fuelBox: {
    backgroundColor: '#172438',
    padding: 16,
    borderRadius: 12,
    gap: 17,
  },
  resultLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  resultWhite: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  resultHighlight: {
    color: '#38BDF8',
    fontSize: 14,
    fontWeight: '800',
  },
  summary: {
    backgroundColor: '#142B42',
    borderRadius: 16,
    padding: 19,
    gap: 18,
    borderWidth: 1,
    borderColor: '#24516F',
    marginBottom: 22,
  },
  summaryTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
  expenseValue: {
    color: '#F87171',
    fontSize: 14,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#34516A',
  },
  finalValue: {
    fontSize: 30,
    fontWeight: '900',
    marginTop: -10,
  },
saveButton: {
  backgroundColor: '#0284C7',
  borderRadius: 13,
  padding: 20,
  alignItems: 'center',
  marginTop: 20,
  marginBottom: 25,
},
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  footer: {
    color: '#64748B',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 25,
    letterSpacing: 1,
  },
});
