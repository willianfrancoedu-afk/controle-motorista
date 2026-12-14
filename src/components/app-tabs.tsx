
import Ionicons from '@expo/vector-icons/Ionicons';
import { NativeTabs } from 'expo-router/native-tabs';

export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor="#0B1220"
      indicatorColor="#172438"
      labelVisibilityMode="labeled"
      labelStyle={{
        color: '#CBD5E1',
        selected: { color: '#38BDF8' },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Início</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/home.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="registro">
        <NativeTabs.Trigger.Label>Registros</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={
            <NativeTabs.Trigger.VectorIcon
              family={Ionicons}
              name="add-circle-outline"
            />
          }
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="despesas">
        <NativeTabs.Trigger.Label>Despesas</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={
            <NativeTabs.Trigger.VectorIcon
              family={Ionicons}
              name="wallet-outline"
            />
          }
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="historico">
        <NativeTabs.Trigger.Label>Histórico</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={
            <NativeTabs.Trigger.VectorIcon
              family={Ionicons}
              name="time-outline"
            />
          }
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="relatorios">
        <NativeTabs.Trigger.Label>Relatórios</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={
            <NativeTabs.Trigger.VectorIcon
              family={Ionicons}
              name="bar-chart-outline"
            />
          }
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
