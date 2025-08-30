import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  RefreshControl,
  StatusBar,
  Animated,
  Dimensions,
  FlatList,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [selectedCrypto, setSelectedCrypto] = useState('portfolio');
  const [hideBalances, setHideBalances] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const { user } = useAuth();

  // Portfolio de criptomonedas con iconos profesionales
  const cryptoPortfolio = [
    {
      id: 'total',
      name: 'Portfolio Total',
      symbol: 'TOTAL',
      balance: 2847.50,
      balanceBOB: 2847.50,
      cryptoAmount: '---',
      change24h: 5.2,
      color: '#FF8C42'
    },
    {
      id: 'matic',
      name: 'Polygon',
      symbol: 'MATIC',
      balance: 125.30,
      balanceBOB: 1247.50,
      cryptoAmount: '42.85',
      change24h: 3.2,
      color: '#8B5CF6'
    },
    {
      id: 'usdt',
      name: 'Tether',
      symbol: 'USDT',
      balance: 98.20,
      balanceBOB: 680.15,
      cryptoAmount: '98.20',
      change24h: 0.1,
      color: '#26A17B'
    },
    {
      id: 'btc',
      name: 'Bitcoin',
      symbol: 'BTC',
      balance: 0.0024,
      balanceBOB: 680.45,
      cryptoAmount: '0.0024',
      change24h: -2.1,
      color: '#F7931A'
    },
    {
      id: 'eth',
      name: 'Ethereum',
      symbol: 'ETH',
      balance: 0.157,
      balanceBOB: 239.40,
      cryptoAmount: '0.157',
      change24h: 1.8,
      color: '#627EEA'
    }
  ];

  const quickActions = [
    {
      id: 'scan_qr',
      title: 'Escanear QR',
      description: 'Pagar en comercios',
      icon: 'scan',
      color: '#FF8C42',
      action: () => navigation.navigate('QRScanner')
    },
    {
      id: 'generate_qr',
      title: 'Cobrar',
      description: 'Generar código QR',
      icon: 'qr',
      color: '#FFD23F',
      action: () => handleGenerateQR()
    },
    {
      id: 'send_crypto',
      title: 'Enviar',
      description: 'A otra billetera',
      icon: 'send',
      color: '#50C878',
      action: () => handleSendCrypto()
    },
    {
      id: 'withdraw_bob',
      title: 'Retirar Bs',
      description: 'A cuenta bancaria',
      icon: 'bank',
      color: '#3B82F6',
      action: () => handleWithdrawBOB()
    }
  ];

  const recentTransactions = [
    {
      id: '1',
      type: 'received',
      crypto: 'MATIC',
      amount: '2.45',
      amountBOB: '125.50',
      contact: 'Tienda Doña María',
      time: 'hace 5 min',
      status: 'completed'
    },
    {
      id: '2',
      type: 'sent',
      crypto: 'USDT',
      amount: '89.20',
      amountBOB: '89.20',
      contact: 'Mercado Rodríguez',
      time: 'hace 1 hora',
      status: 'completed'
    },
    {
      id: '3',
      type: 'withdraw',
      crypto: 'BOB',
      amount: '300.00',
      amountBOB: '300.00',
      contact: 'Banco Union',
      time: 'hace 3 horas',
      status: 'processing'
    },
    {
      id: '4',
      type: 'received',
      crypto: 'ETH',
      amount: '0.032',
      amountBOB: '48.75',
      contact: 'Ana Quispe',
      time: 'ayer',
      status: 'completed'
    }
  ];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setRefreshing(false);
  };

  const handleGenerateQR = () => {
    Alert.alert(
      'Generar código de cobro',
      'Selecciona la criptomoneda y monto:',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'MATIC', onPress: () => promptAmount('MATIC') },
        { text: 'USDT', onPress: () => promptAmount('USDT') },
        { text: 'ETH', onPress: () => promptAmount('ETH') },
        { text: 'BTC', onPress: () => promptAmount('BTC') },
      ]
    );
  };

  const promptAmount = (crypto) => {
    Alert.prompt(
      `Cobrar en ${crypto}`,
      'Ingrese el monto en bolivianos:',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Generar QR', onPress: (amount) => generateQR(crypto, amount) },
      ],
      'plain-text',
      '',
      'numeric'
    );
  };

  const generateQR = (crypto, amountBOB) => {
    const rates = {
      'MATIC': 29.12,
      'USDT': 6.92,
      'ETH': 1524.30,
      'BTC': 283750.00
    };
    
    const cryptoAmount = (parseFloat(amountBOB) / rates[crypto]).toFixed(6);
    
    Alert.alert(
      'QR de cobro generado',
      `Monto: ${amountBOB} Bs\nEquivale a: ${cryptoAmount} ${crypto}\n\nMuestre este código para recibir el pago`,
      [{ text: 'Entendido', style: 'default' }]
    );
  };

  const handleSendCrypto = () => {
    Alert.alert(
      'Enviar criptomonedas',
      'Selecciona la moneda a enviar:',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'MATIC (42.85)', onPress: () => showSendForm('MATIC') },
        { text: 'USDT (98.20)', onPress: () => showSendForm('USDT') },
        { text: 'ETH (0.157)', onPress: () => showSendForm('ETH') },
        { text: 'BTC (0.0024)', onPress: () => showSendForm('BTC') },
      ]
    );
  };

  const showSendForm = (crypto) => {
    Alert.alert(
      `Enviar ${crypto}`,
      `Próximamente: formulario para enviar ${crypto} a otra billetera o dirección`,
      [{ text: 'Entendido' }]
    );
  };

  const handleWithdrawBOB = () => {
    const totalBOB = cryptoPortfolio.find(c => c.id === 'total').balanceBOB;
    Alert.alert(
      'Retirar a bolivianos',
      `Saldo disponible: ${totalBOB.toFixed(2)} Bs\n\nSeleccione método de retiro:`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Banco Union', onPress: () => withdrawToBanco('Union') },
        { text: 'Banco Nacional', onPress: () => withdrawToBanco('Nacional') },
        { text: 'Tigo Money', onPress: () => withdrawToWallet('Tigo Money') },
        { text: 'Billetera Móvil', onPress: () => withdrawToWallet('Móvil') },
      ]
    );
  };

  const withdrawToBanco = (banco) => {
    Alert.prompt(
      `Retirar a ${banco}`,
      'Ingrese el monto en bolivianos:',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Continuar', onPress: (amount) => processWithdrawal(banco, amount) },
      ],
      'plain-text',
      '',
      'numeric'
    );
  };

  const withdrawToWallet = (wallet) => {
    Alert.prompt(
      `Retirar a ${wallet}`,
      'Ingrese el monto en bolivianos:',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Continuar', onPress: (amount) => processWithdrawal(wallet, amount) },
      ],
      'plain-text',
      '',
      'numeric'
    );
  };

  const processWithdrawal = (method, amount) => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Ingrese un monto válido');
      return;
    }
    
    Alert.alert(
      'Retiro procesado',
      `Monto: ${amount} Bs\nDestino: ${method}\nTiempo estimado: 30 minutos\n\nSu retiro está siendo procesado`,
      [{ text: 'Entendido' }]
    );
  };

  const renderCryptoIcon = (crypto) => {
    switch (crypto.id) {
      case 'total':
        return (
          <View style={styles.totalPortfolioIcon}>
            <View style={styles.coinStack1} />
            <View style={styles.coinStack2} />
            <View style={styles.coinStack3} />
          </View>
        );
      case 'matic':
        return (
          <View style={styles.maticIcon}>
            <View style={styles.polygonShape} />
          </View>
        );
      case 'usdt':
        return (
          <View style={styles.usdtIcon}>
            <View style={styles.tetherCircle} />
            <View style={styles.tetherLine} />
          </View>
        );
      case 'btc':
        return (
          <View style={styles.btcIcon}>
            <View style={styles.bitcoinCircle}>
              <View style={styles.bitcoinB} />
            </View>
          </View>
        );
      case 'eth':
        return (
          <View style={styles.ethIcon}>
            <View style={styles.ethereumDiamond} />
            <View style={styles.ethereumBase} />
          </View>
        );
      default:
        return <View style={styles.defaultIcon} />;
    }
  };

  const renderActionIcon = (action) => {
    switch (action.icon) {
      case 'scan':
        return (
          <View style={styles.scanIcon}>
            <View style={styles.scanFrame} />
            <View style={styles.scanCorner1} />
            <View style={styles.scanCorner2} />
            <View style={styles.scanCorner3} />
            <View style={styles.scanCorner4} />
            <View style={styles.scanLine} />
          </View>
        );
      case 'qr':
        return (
          <View style={styles.qrIcon}>
            <View style={styles.qrGrid}>
              <View style={styles.qrDot} />
              <View style={styles.qrDot} />
              <View style={styles.qrDot} />
              <View style={styles.qrDot} />
              <View style={styles.qrDot} />
              <View style={styles.qrDot} />
            </View>
          </View>
        );
      case 'send':
        return (
          <View style={styles.sendIcon}>
            <View style={styles.sendArrow} />
            <View style={styles.sendTail} />
          </View>
        );
      case 'bank':
        return (
          <View style={styles.bankIcon}>
            <View style={styles.bankBuilding} />
            <View style={styles.bankColumn1} />
            <View style={styles.bankColumn2} />
            <View style={styles.bankColumn3} />
          </View>
        );
      default:
        return <View style={styles.defaultActionIcon} />;
    }
  };

  const renderTransactionIcon = (transaction) => {
    const iconColor = transaction.type === 'received' ? '#50C878' : 
                      transaction.type === 'sent' ? '#FF8C42' : '#3B82F6';
    
    if (transaction.type === 'received') {
      return (
        <View style={[styles.transactionIconContainer, { backgroundColor: iconColor + '20' }]}>
          <View style={[styles.receiveIcon, { backgroundColor: iconColor }]}>
            <View style={styles.receiveArrow} />
          </View>
        </View>
      );
    } else if (transaction.type === 'sent') {
      return (
        <View style={[styles.transactionIconContainer, { backgroundColor: iconColor + '20' }]}>
          <View style={[styles.sendTransactionIcon, { backgroundColor: iconColor }]}>
            <View style={styles.sendTransactionArrow} />
          </View>
        </View>
      );
    } else {
      return (
        <View style={[styles.transactionIconContainer, { backgroundColor: iconColor + '20' }]}>
          <View style={[styles.withdrawIcon, { backgroundColor: iconColor }]}>
            <View style={styles.withdrawBuilding} />
          </View>
        </View>
      );
    }
  };

  const renderCryptoCard = ({ item }) => (
    <TouchableOpacity 
      style={[
        styles.cryptoCard,
        selectedCrypto === item.id && styles.cryptoCardSelected
      ]}
      onPress={() => setSelectedCrypto(item.id)}
    >
      <View style={styles.cryptoHeader}>
        <View style={[styles.cryptoIconContainer, { backgroundColor: item.color + '15' }]}>
          {renderCryptoIcon(item)}
        </View>
        <View style={styles.cryptoInfo}>
          <Text style={styles.cryptoName}>{item.name}</Text>
          <Text style={styles.cryptoSymbol}>{item.symbol}</Text>
        </View>
        <View style={[
          styles.changeIndicator,
          item.change24h >= 0 ? styles.changePositive : styles.changeNegative
        ]}>
          <Text style={[
            styles.changeText,
            item.change24h >= 0 ? styles.changeTextPositive : styles.changeTextNegative
          ]}>
            {item.change24h >= 0 ? '+' : ''}{item.change24h}%
          </Text>
        </View>
      </View>
      
      <View style={styles.cryptoAmounts}>
        <Text style={styles.cryptoBalanceBOB}>
          {hideBalances ? '••••••' : `${item.balanceBOB.toFixed(2)} Bs`}
        </Text>
        <Text style={styles.cryptoBalanceCrypto}>
          {hideBalances ? '••••••' : `${item.cryptoAmount} ${item.symbol}`}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderQuickAction = (action) => (
    <TouchableOpacity key={action.id} style={styles.quickActionCard} onPress={action.action}>
      <View style={[styles.quickActionIcon, { backgroundColor: action.color + '15' }]}>
        {renderActionIcon(action)}
      </View>
      <Text style={styles.quickActionTitle}>{action.title}</Text>
      <Text style={styles.quickActionDescription}>{action.description}</Text>
    </TouchableOpacity>
  );

  const renderTransaction = ({ item }) => (
    <TouchableOpacity style={styles.transactionCard}>
      <View style={styles.transactionHeader}>
        {renderTransactionIcon(item)}
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionContact}>{item.contact}</Text>
          <Text style={styles.transactionCrypto}>{item.crypto}</Text>
          <Text style={styles.transactionTime}>{item.time}</Text>
        </View>
        <View style={styles.transactionAmounts}>
          <Text style={[
            styles.transactionAmount,
            item.type === 'received' ? styles.receivedAmount : 
            item.type === 'sent' ? styles.sentAmount : styles.withdrawAmount
          ]}>
            {item.type === 'received' ? '+' : '-'}{item.amountBOB} Bs
          </Text>
          <Text style={styles.transactionCryptoAmount}>
            {item.type === 'withdraw' ? 'Retiro bancario' : `${item.amount} ${item.crypto}`}
          </Text>
        </View>
      </View>
      
      <View style={[
        styles.statusBadge,
        item.status === 'completed' ? styles.completedBadge : styles.processingBadge
      ]}>
        <View style={[
          styles.statusIndicator,
          item.status === 'completed' ? styles.completedIndicator : styles.processingIndicator
        ]} />
        <Text style={[
          styles.statusText,
          item.status === 'completed' ? styles.completedText : styles.processingText
        ]}>
          {item.status === 'completed' ? 'Completado' : 'Procesando'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Background Elements - Mismo estilo que OnboardingScreen */}
      <View style={styles.backgroundElements}>
        <View style={styles.orangeCircle} />
        <View style={styles.yellowSquare} />
        <View style={styles.redAccent} />
      </View>

      <Animated.View style={[
        styles.content, 
        { 
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}>
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.greeting}>
              <Text style={styles.greetingText}>Buenos días</Text>
              <Text style={styles.userName}>{user?.firstName || 'Usuario'}</Text>
            </View>
            
            <View style={styles.headerActions}>
              <TouchableOpacity 
                style={styles.eyeButton}
                onPress={() => setHideBalances(!hideBalances)}
              >
                <View style={[styles.eyeIcon, hideBalances && styles.eyeIconClosed]}>
                  <View style={[styles.eyePupil, hideBalances && styles.eyePupilHidden]} />
                </View>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.profileButton}
                onPress={() => Alert.alert('Perfil', 'Configuración y seguridad')}
              >
                <View style={styles.profileIcon}>
                  <Text style={styles.profileInitial}>
                    {(user?.firstName || 'U').charAt(0).toUpperCase()}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <ScrollView 
          style={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              colors={['#FF8C42']}
              tintColor="#FF8C42"
            />
          }
        >
          {/* Crypto Portfolio */}
          <View style={styles.portfolioSection}>
            <Text style={styles.sectionTitle}>Mi portfolio</Text>
            <FlatList
              data={cryptoPortfolio}
              renderItem={renderCryptoCard}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.portfolioList}
            />
          </View>

          {/* Quick Actions */}
          <View style={styles.actionsSection}>
            <Text style={styles.sectionTitle}>Acciones rápidas</Text>
            <View style={styles.actionsGrid}>
              {quickActions.map(renderQuickAction)}
            </View>
          </View>

          {/* Exchange Rates */}
          <View style={styles.ratesSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Cotizaciones</Text>
              <TouchableOpacity onPress={() => Alert.alert('Cotizaciones', 'Precios en tiempo real')}>
                <Text style={styles.seeAllText}>Ver más</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.rateCard}>
                <Text style={styles.rateCrypto}>1 MATIC</Text>
                <Text style={styles.rateBOB}>29.12 Bs</Text>
                <View style={styles.rateChangePositive}>
                  <Text style={styles.rateChangeText}>+3.2%</Text>
                </View>
              </View>
              <View style={styles.rateCard}>
                <Text style={styles.rateCrypto}>1 USDT</Text>
                <Text style={styles.rateBOB}>6.92 Bs</Text>
                <View style={styles.rateChangePositive}>
                  <Text style={styles.rateChangeText}>+0.1%</Text>
                </View>
              </View>
              <View style={styles.rateCard}>
                <Text style={styles.rateCrypto}>1 ETH</Text>
                <Text style={styles.rateBOB}>15,243 Bs</Text>
                <View style={styles.rateChangePositive}>
                  <Text style={styles.rateChangeText}>+1.8%</Text>
                </View>
              </View>
              <View style={styles.rateCard}>
                <Text style={styles.rateCrypto}>1 BTC</Text>
                <Text style={styles.rateBOB}>283,750 Bs</Text>
                <View style={styles.rateChangeNegative}>
                  <Text style={styles.rateChangeTextNeg}>-2.1%</Text>
                </View>
              </View>
            </ScrollView>
          </View>

          {/* Recent Transactions */}
          <View style={styles.transactionsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Actividad reciente</Text>
              <TouchableOpacity onPress={() => Alert.alert('Historial', 'Ver todas las transacciones')}>
                <Text style={styles.seeAllText}>Ver todo</Text>
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={recentTransactions}
              renderItem={renderTransaction}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          </View>

          {/* Services */}
          <View style={styles.servicesSection}>
            <Text style={styles.sectionTitle}>Servicios adicionales</Text>
            <View style={styles.servicesGrid}>
              <TouchableOpacity 
                style={styles.serviceCard}
                onPress={() => Alert.alert('DeFi', 'Finanzas descentralizadas próximamente')}
              >
                <View style={styles.serviceIcon}>
                  <View style={styles.defiIcon}>
                    <View style={styles.defiCircle} />
                    <View style={styles.defiLine} />
                  </View>
                </View>
                <Text style={styles.serviceTitle}>DeFi</Text>
                <Text style={styles.serviceDescription}>Yield farming</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.serviceCard}
                onPress={() => Alert.alert('Staking', 'Staking de criptomonedas próximamente')}
              >
                <View style={styles.serviceIcon}>
                  <View style={styles.stakingIcon}>
                    <View style={styles.stakingStack1} />
                    <View style={styles.stakingStack2} />
                    <View style={styles.stakingStack3} />
                  </View>
                </View>
                <Text style={styles.serviceTitle}>Staking</Text>
                <Text style={styles.serviceDescription}>Gana intereses</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.serviceCard}
                onPress={() => Alert.alert('Trading', 'Exchange de criptomonedas próximamente')}
              >
                <View style={styles.serviceIcon}>
                  <View style={styles.tradingIcon}>
                    <View style={styles.tradingChart} />
                    <View style={styles.tradingArrow} />
                  </View>
                </View>
                <Text style={styles.serviceTitle}>Trading</Text>
                <Text style={styles.serviceDescription}>Intercambiar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.serviceCard}
                onPress={() => Alert.alert('Más servicios', 'Préstamos, seguros y más')}
              >
                <View style={styles.serviceIcon}>
                  <View style={styles.moreServicesIcon}>
                    <View style={styles.moreDot1} />
                    <View style={styles.moreDot2} />
                    <View style={styles.moreDot3} />
                  </View>
                </View>
                <Text style={styles.serviceTitle}>Más</Text>
                <Text style={styles.serviceDescription}>Explorar todo</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.bottomSpacing} />
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  backgroundElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  orangeCircle: {
    position: 'absolute',
    top: 100,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#FF8C42',
    opacity: 0.05,
  },
  yellowSquare: {
    position: 'absolute',
    top: 400,
    left: -30,
    width: 100,
    height: 100,
    borderRadius: 20,
    backgroundColor: '#FFD23F',
    opacity: 0.08,
    transform: [{ rotate: '15deg' }],
  },
  redAccent: {
    position: 'absolute',
    bottom: 200,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF6B35',
    opacity: 0.1,
  },
  content: {
    flex: 1,
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    flex: 1,
  },
  greetingText: {
    fontSize: 15,
    color: '#666666',
    fontFamily: 'System',
    fontWeight: '400',
  },
  userName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1A1A',
    fontFamily: 'System',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  eyeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  eyeIcon: {
    width: 24,
    height: 16,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  eyeIconClosed: {
    backgroundColor: '#FF8C42',
  },
  eyePupil: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1A1A1A',
  },
  eyePupilHidden: {
    backgroundColor: '#FFFFFF',
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FF8C42',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF8C42',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  profileIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'System',
  },
  scrollContent: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  portfolioSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 20,
    paddingHorizontal: 24,
    fontFamily: 'System',
  },
  portfolioList: {
    paddingHorizontal: 24,
    gap: 16,
  },
  cryptoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    width: width * 0.75,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  cryptoCardSelected: {
    borderColor: '#FF8C42',
    backgroundColor: '#FFF8F2',
  },
  cryptoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cryptoIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cryptoInfo: {
    flex: 1,
  },
  cryptoName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: 'System',
  },
  cryptoSymbol: {
    fontSize: 14,
    color: '#666666',
    fontFamily: 'System',
    marginTop: 2,
  },
  changeIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  changePositive: {
    backgroundColor: '#E8F5E8',
  },
  changeNegative: {
    backgroundColor: '#FFF0F0',
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'System',
  },
  changeTextPositive: {
    color: '#50C878',
  },
  changeTextNegative: {
    color: '#FF6B35',
  },
  cryptoAmounts: {
    alignItems: 'flex-start',
  },
  cryptoBalanceBOB: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 4,
    fontFamily: 'System',
  },
  cryptoBalanceCrypto: {
    fontSize: 16,
    color: '#666666',
    fontFamily: 'System',
  },
  
  // Iconos profesionales para criptomonedas
  totalPortfolioIcon: {
    width: 28,
    height: 28,
    position: 'relative',
  },
  coinStack1: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FF8C42',
    top: 0,
    left: 6,
  },
  coinStack2: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FFD23F',
    top: 4,
    left: 3,
  },
  coinStack3: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#50C878',
    top: 8,
    left: 9,
  },
  maticIcon: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  polygonShape: {
    width: 20,
    height: 20,
    backgroundColor: '#8B5CF6',
    transform: [{ rotate: '45deg' }],
    borderRadius: 4,
  },
  usdtIcon: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  tetherCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#26A17B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tetherLine: {
    position: 'absolute',
    width: 12,
    height: 2,
    backgroundColor: '#FFFFFF',
  },
  btcIcon: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bitcoinCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F7931A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bitcoinB: {
    width: 10,
    height: 12,
    backgroundColor: '#FFFFFF',
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
  },
  ethIcon: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  ethereumDiamond: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#627EEA',
    position: 'absolute',
    top: 2,
  },
  ethereumBase: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#627EEA',
    position: 'absolute',
    bottom: 2,
  },

  // Sección de acciones rápidas
  actionsSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 24,
    marginBottom: 12,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 24,
    gap: 12,
  },
  quickActionCard: {
    width: (width - 60) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
    fontFamily: 'System',
  },
  quickActionDescription: {
    fontSize: 13,
    color: '#666666',
    textAlign: 'center',
    fontFamily: 'System',
  },

  // Iconos de acciones profesionales
  scanIcon: {
    width: 28,
    height: 28,
    position: 'relative',
  },
  scanFrame: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#FF8C42',
    borderRadius: 4,
  },
  scanCorner1: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 6,
    height: 6,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopColor: '#FF8C42',
    borderLeftColor: '#FF8C42',
  },
  scanCorner2: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 6,
    height: 6,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopColor: '#FF8C42',
    borderRightColor: '#FF8C42',
  },
  scanCorner3: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 6,
    height: 6,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomColor: '#FF8C42',
    borderLeftColor: '#FF8C42',
  },
  scanCorner4: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 6,
    height: 6,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomColor: '#FF8C42',
    borderRightColor: '#FF8C42',
  },
  scanLine: {
    position: 'absolute',
    top: 10,
    left: 4,
    width: 12,
    height: 2,
    backgroundColor: '#FF8C42',
    borderRadius: 1,
  },
  qrIcon: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrGrid: {
    width: 20,
    height: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
  },
  qrDot: {
    width: 4,
    height: 4,
    backgroundColor: '#FFD23F',
    borderRadius: 1,
  },
  sendIcon: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  sendArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#50C878',
  },
  sendTail: {
    position: 'absolute',
    width: 12,
    height: 2,
    backgroundColor: '#50C878',
    borderRadius: 1,
    left: -6,
  },
  bankIcon: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  bankBuilding: {
    width: 20,
    height: 12,
    backgroundColor: '#3B82F6',
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  bankColumn1: {
    position: 'absolute',
    bottom: 2,
    left: 6,
    width: 2,
    height: 8,
    backgroundColor: '#FFFFFF',
  },
  bankColumn2: {
    position: 'absolute',
    bottom: 2,
    left: 11,
    width: 2,
    height: 8,
    backgroundColor: '#FFFFFF',
  },
  bankColumn3: {
    position: 'absolute',
    bottom: 2,
    right: 6,
    width: 2,
    height: 8,
    backgroundColor: '#FFFFFF',
  },

  // Sección de cotizaciones
  ratesSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 24,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  seeAllText: {
    fontSize: 14,
    color: '#FF8C42',
    fontWeight: '600',
    fontFamily: 'System',
  },
  rateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginLeft: 24,
    marginRight: 8,
    minWidth: 120,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  rateCrypto: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
    fontFamily: 'System',
  },
  rateBOB: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
    fontFamily: 'System',
  },
  rateChangePositive: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  rateChangeNegative: {
    backgroundColor: '#FFF0F0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  rateChangeText: {
    fontSize: 12,
    color: '#50C878',
    fontWeight: '600',
    fontFamily: 'System',
  },
  rateChangeTextNeg: {
    fontSize: 12,
    color: '#FF6B35',
    fontWeight: '600',
    fontFamily: 'System',
  },

  // Sección de transacciones
  transactionsSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 24,
    marginBottom: 12,
  },
  transactionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 24,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  transactionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  receiveIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  receiveArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#FFFFFF',
  },
  sendTransactionIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendTransactionArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#FFFFFF',
  },
  withdrawIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  withdrawBuilding: {
    width: 12,
    height: 8,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 1,
    borderTopRightRadius: 1,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionContact: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
    fontFamily: 'System',
  },
  transactionCrypto: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
    fontFamily: 'System',
  },
  transactionTime: {
    fontSize: 12,
    color: '#999999',
    fontFamily: 'System',
  },
  transactionAmounts: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'System',
    marginBottom: 2,
  },
  receivedAmount: {
    color: '#50C878',
  },
  sentAmount: {
    color: '#1A1A1A',
  },
  withdrawAmount: {
    color: '#3B82F6',
  },
  transactionCryptoAmount: {
    fontSize: 12,
    color: '#8B5CF6',
    fontWeight: '500',
    fontFamily: 'System',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  completedBadge: {
    backgroundColor: '#E8F5E8',
  },
  processingBadge: {
    backgroundColor: '#FFF5E6',
  },
  statusIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  completedIndicator: {
    backgroundColor: '#50C878',
  },
  processingIndicator: {
    backgroundColor: '#FFD23F',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'System',
  },
  completedText: {
    color: '#50C878',
  },
  processingText: {
    color: '#FFD23F',
  },

  // Sección de servicios
  servicesSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 24,
    marginBottom: 12,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 24,
    gap: 12,
  },
  serviceCard: {
    width: (width - 60) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  serviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF8F2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
    fontFamily: 'System',
  },
  serviceDescription: {
    fontSize: 13,
    color: '#666666',
    textAlign: 'center',
    fontFamily: 'System',
  },

  // Iconos de servicios profesionales
  defiIcon: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  defiCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#8B5CF6',
  },
  defiLine: {
    position: 'absolute',
    width: 20,
    height: 2,
    backgroundColor: '#8B5CF6',
    borderRadius: 1,
  },
  stakingIcon: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  stakingStack1: {
    position: 'absolute',
    width: 12,
    height: 4,
    backgroundColor: '#50C878',
    borderRadius: 2,
    bottom: 2,
  },
  stakingStack2: {
    position: 'absolute',
    width: 12,
    height: 4,
    backgroundColor: '#50C878',
    borderRadius: 2,
    bottom: 8,
    opacity: 0.8,
  },
  stakingStack3: {
    position: 'absolute',
    width: 12,
    height: 4,
    backgroundColor: '#50C878',
    borderRadius: 2,
    bottom: 14,
    opacity: 0.6,
  },
  tradingIcon: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  tradingChart: {
    width: 16,
    height: 12,
    backgroundColor: 'transparent',
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderBottomColor: '#3B82F6',
    borderLeftColor: '#3B82F6',
  },
  tradingArrow: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderBottomWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#3B82F6',
    transform: [{ rotate: '45deg' }],
  },
  moreServicesIcon: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 3,
  },
  moreDot1: {
    width: 4,
    height: 4,
    backgroundColor: '#FFD23F',
    borderRadius: 2,
  },
  moreDot2: {
    width: 4,
    height: 4,
    backgroundColor: '#FFD23F',
    borderRadius: 2,
  },
  moreDot3: {
    width: 4,
    height: 4,
    backgroundColor: '#FFD23F',
    borderRadius: 2,
  },

  defaultIcon: {
    width: 24,
    height: 24,
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
  },
  defaultActionIcon: {
    width: 24,
    height: 24,
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
  },
  bottomSpacing: {
    height: 40,
  },
});
