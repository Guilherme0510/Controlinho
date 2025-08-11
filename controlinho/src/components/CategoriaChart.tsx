import { View, Dimensions, Text } from 'react-native';
import { BarChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

const CategoriaChart = () => {
  const data = {
    labels: ['Mercado', 'Transporte', 'Lanche', 'Saúde', 'Contas'],
    datasets: [
      {
        data: [300, 120, 90, 150, 200],
      },
    ],
  };

  const chartConfig = {
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(171, 151, 79, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(70, 68, 68, ${opacity})`,
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: '#e3e3e3',
    },
    propsForLabels: {
      fontSize: 12,
      fontWeight: 'bold',
    },

  };

  return (
    <View>
      <BarChart
        data={data}
        width={screenWidth - 70}
        height={250}
        fromZero
        showValuesOnTopOfBars
        chartConfig={chartConfig}
        style={{
          borderRadius: 16,
        }}
        yAxisLabel={''}
        yAxisSuffix={''}
        
      />
    </View>
  );
};

export default CategoriaChart;
