import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import React, { useState } from 'react';
import { View, Text, Pressable, FlatList } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import Modal from 'react-native-modal';

LocaleConfig.locales['pt-br'] = {
  monthNames: [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ],
  monthNamesShort: [
    'Jan',
    'Fev',
    'Mar',
    'Abr',
    'Mai',
    'Jun',
    'Jul',
    'Ago',
    'Set',
    'Out',
    'Nov',
    'Dez',
  ],
  dayNames: [
    'Domingo',
    'Segunda-feira',
    'Terça-feira',
    'Quarta-feira',
    'Quinta-feira',
    'Sexta-feira',
    'Sábado',
  ],
  dayNamesShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
  today: 'Hoje',
};

LocaleConfig.defaultLocale = 'pt-br';

type Gasto = { categoria: string; valor: number; cor: string };
type GastosPorDia = { [date: string]: Gasto[] };

const gastosPorDia: GastosPorDia = {
  '2025-08-01': [
    { categoria: 'Alimentação', valor: 80, cor: '#FF9F68' },
    { categoria: 'Transporte', valor: 40, cor: '#FF9F68' },
  ],
  '2025-08-02': [{ categoria: 'Lazer', valor: 120, cor: '#6AC6D4' }],
  '2025-08-03': [{ categoria: 'Mercado', valor: 150, cor: '#E6CB6A' }],
};

const markedDates = Object.keys(gastosPorDia).reduce((acc: { [key: string]: any }, date) => {
  acc[date] = {
    customStyles: {
      container: { backgroundColor: gastosPorDia[date][0].cor },
      text: { color: 'white' },
    },
  };
  return acc;
}, {});

const CalendarHome = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [selectedDate, setSelectedDate] = useState('');

  const onDayPress = (day: any) => {
    const data = gastosPorDia[day.dateString];
    if (data) {
      const dataFormatada = format(parseISO(day.dateString), "dd 'de' MMMM 'de' yyyy", {
        locale: ptBR,
      });

      setSelectedDate(dataFormatada);
      setGastos(data);
      setModalVisible(true);
    }
  };

  return (
    <View className="flex-1 bg-white px-4 pt-10">
      <Calendar
        onDayPress={onDayPress}
        markingType="custom"
        markedDates={markedDates}
        theme={{
          textSectionTitleColor: '#464444',
          selectedDayTextColor: '#ffffff',
          monthTextColor: '#464444',
          arrowColor: '#464444',
          todayTextColor: '#E6CB6A',
        }}
      />

      <Modal isVisible={modalVisible} onBackdropPress={() => setModalVisible(false)}>
        <View className="rounded-2xl bg-white p-6">
          <Text className="mb-4 text-xl font-bold text-gray-800">Gastos em {selectedDate}</Text>

          <FlatList
            data={gastos}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <View className="flex-row justify-between border-b border-gray-200 py-2">
                <Text className="text-base text-gray-700">{item.categoria}</Text>
                <Text className="text-base font-semibold text-gray-800">
                  R$ {item.valor.toFixed(2).replace('.', ',')}
                </Text>
              </View>
            )}
          />

          <Pressable
            onPress={() => setModalVisible(false)}
            className="mt-6 rounded-xl bg-yellow-400 py-3">
            <Text className="text-center text-base font-bold text-white">Fechar</Text>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
};

export default CalendarHome;
