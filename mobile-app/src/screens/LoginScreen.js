import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  StatusBar,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

export default function LoginScreen({ navigation }) {
  const [loginData, setLoginData] = useState({
    identifier: '', // email o teléfono
    pin: ''
  });
  const [loginMethod, setLoginMethod] = useState('email'); // 'email' o 'phone'
  const [focusedInput, setFocusedInput] = useState(null);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const validateForm = () => {
    const newErrors = {};

    if (!loginData.identifier.trim()) {
      newErrors.identifier = loginMethod === 'email' 
        ? 'Correo electrónico requerido' 
        : 'Número de teléfono requerido';
    } else if (loginMethod === 'email' && !/\S+@\S+\.\S+/.test(loginData.identifier)) {
      newErrors.identifier = 'Formato de correo inválido';
    } else if (loginMethod === 'phone' && loginData.identifier.length !== 8) {
      newErrors.identifier = 'El teléfono debe tener 8 dígitos';
    }

    if (!loginData.pin) {
      newErrors.pin = 'PIN requerido';
    } else if (loginData.pin.length !== 6) {
      newErrors.pin = 'El PIN debe tener 6 dígitos';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    console.log('🔑 Intentando login con:', loginData.identifier, 'método:', loginMethod);

    // Simular autenticación
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simular login exitoso
      Alert.alert(
        '¡Bienvenido de vuelta!',
        `Has ingresado exitosamente a tu cuenta Pagalay.`,
        [
          {
            text: 'Continuar',
            onPress: () => {
              navigation.reset({
                index: 0,
                routes: [{ name: 'Home' }],
              });
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Credenciales incorrectas');
    } finally {
      setIsLoading(false);
    }
  };

  const updateField = (field, value) => {
    setLoginData(prev => ({ ...prev, [field]: value }));
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const switchLoginMethod = (method) => {
    setLoginMethod(method);
    setLoginData(prev => ({ ...prev, identifier: '' }));
    setErrors(prev => ({ ...prev, identifier: null }));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <View style={styles.backgroundElements}>
        <View style={styles.orangeCircle} />
        <View style={styles.yellowAccent} />
        <View style={styles.redAccent} />
      </View>

      <KeyboardAvoidingView 
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Animated.View style={[styles.content, { opacity: fadeAnim }]}>

            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
              >
                <Text style={styles.backArrow}>←</Text>
              </TouchableOpacity>
              
              <View style={styles.headerContent}>
                <Text style={styles.title}>Iniciar sesión</Text>
                <Text style={styles.subtitle}>Accede a tu billetera MATIC</Text>
              </View>
            </View>

            {/* Login Method Toggle */}
            <View style={styles.loginMethodContainer}>
              <TouchableOpacity
                style={[
                  styles.methodButton,
                  loginMethod === 'email' && styles.methodButtonActive
                ]}
                onPress={() => switchLoginMethod('email')}
              >
                <View style={[
                  styles.methodIcon,
                  loginMethod === 'email' && styles.methodIconActive
                ]}>
                  <View style={styles.emailIconShape} />
                </View>
                <Text style={[
                  styles.methodText,
                  loginMethod === 'email' && styles.methodTextActive
                ]}>
                  Email
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.methodButton,
                  loginMethod === 'phone' && styles.methodButtonActive
                ]}
                onPress={() => switchLoginMethod('phone')}
              >
                <View style={[
                  styles.methodIcon,
                  loginMethod === 'phone' && styles.methodIconActive
                ]}>
                  <View style={styles.phoneIconShape} />
                </View>
                <Text style={[
                  styles.methodText,
                  loginMethod === 'phone' && styles.methodTextActive
                ]}>
                  Teléfono
                </Text>
              </TouchableOpacity>
            </View>

            {/* Login Form */}
            <View style={styles.formCard}>
              <View style={styles.formHeader}>
                <View style={styles.loginIcon}>
                  <View style={styles.userIcon} />
                </View>
                <Text style={styles.formTitle}>Ingresa tus datos</Text>
              </View>

              {/* Identifier Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {loginMethod === 'email' ? 'Correo electrónico *' : 'Número de teléfono *'}
                </Text>
                
                {loginMethod === 'phone' ? (
                  <View style={styles.phoneInputContainer}>
                    <View style={styles.countryCode}>
                      <View style={styles.boliviaFlag}>
                        <View style={styles.flagRed} />
                        <View style={styles.flagYellow} />
                        <View style={styles.flagGreen} />
                      </View>
                      <Text style={styles.countryCodeText}>+591</Text>
                    </View>
                    <TextInput
                      style={[
                        styles.phoneInput,
                        focusedInput === 'identifier' && styles.inputFocused,
                        errors.identifier && styles.inputError
                      ]}
                      placeholder="12345678"
                      value={loginData.identifier}
                      onChangeText={(value) => updateField('identifier', value)}
                      keyboardType="numeric"
                      maxLength={8}
                      onFocus={() => setFocusedInput('identifier')}
                      onBlur={() => setFocusedInput(null)}
                      placeholderTextColor="#999999"
                    />
                  </View>
                ) : (
                  <TextInput
                    style={[
                      styles.textInput,
                      focusedInput === 'identifier' && styles.inputFocused,
                      errors.identifier && styles.inputError
                    ]}
                    placeholder="ejemplo@gmail.com"
                    value={loginData.identifier}
                    onChangeText={(value) => updateField('identifier', value)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    onFocus={() => setFocusedInput('identifier')}
                    onBlur={() => setFocusedInput(null)}
                    placeholderTextColor="#999999"
                  />
                )}
                
                {errors.identifier && (
                  <Text style={styles.errorText}>{errors.identifier}</Text>
                )}
              </View>

              {/* PIN Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>PIN de seguridad *</Text>
                <TextInput
                  style={[
                    styles.pinInput,
                    focusedInput === 'pin' && styles.inputFocused,
                    errors.pin && styles.inputError
                  ]}
                  placeholder="• • • • • •"
                  value={loginData.pin}
                  onChangeText={(value) => updateField('pin', value)}
                  keyboardType="numeric"
                  maxLength={6}
                  secureTextEntry
                  onFocus={() => setFocusedInput('pin')}
                  onBlur={() => setFocusedInput(null)}
                  placeholderTextColor="#CCCCCC"
                />
                {errors.pin && (
                  <Text style={styles.errorText}>{errors.pin}</Text>
                )}
              </View>

              {/* Forgot PIN */}
              <TouchableOpacity style={styles.forgotPinButton}>
                <Text style={styles.forgotPinText}>¿Olvidaste tu PIN?</Text>
              </TouchableOpacity>

              {/* Info Card */}
              <View style={styles.infoCardSmall}>
                <View style={styles.infoIconSmall}>
                  <View style={styles.keyIcon} />
                </View>
                <View style={styles.infoContentSmall}>
                  <Text style={styles.infoTitleSmall}>Acceso seguro</Text>
                  <Text style={styles.infoDescriptionSmall}>
                    Tu PIN protege el acceso a tu billetera
                  </Text>
                </View>
              </View>

            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[
                styles.loginButton,
                isLoading && styles.loginButtonDisabled
              ]}
              onPress={handleLogin}
              activeOpacity={0.9}
              disabled={isLoading}
            >
              <Text style={[
                styles.loginButtonText,
                isLoading && styles.loginButtonTextDisabled
              ]}>
                {isLoading ? 'Verificando...' : 'Iniciar sesión'}
              </Text>
              {!isLoading && (
                <View style={styles.loginButtonIcon}>
                  <Text style={styles.loginButtonArrow}>→</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Register Link */}
            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>¿No tienes cuenta? </Text>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={styles.registerLink}>Crear cuenta</Text>
              </TouchableOpacity>
            </View>

          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    right: -80,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#FF8C42',
    opacity: 0.08,
  },
  yellowAccent: {
    position: 'absolute',
    top: 350,
    left: -40,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFD23F',
    opacity: 0.1,
  },
  redAccent: {
    position: 'absolute',
    bottom: 180,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF6B35',
    opacity: 0.12,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  content: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  backArrow: {
    fontSize: 20,
    color: '#1A1A1A',
    fontFamily: 'System',
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 4,
    fontFamily: 'System',
  },
  subtitle: {
    fontSize: 14,
    color: '#666666',
    fontFamily: 'System',
  },
  loginMethodContainer: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 4,
    marginBottom: 30,
    gap: 4,
  },
  methodButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
  methodButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  methodIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  methodIconActive: {
    backgroundColor: '#FF8C42',
  },
  emailIconShape: {
    width: 12,
    height: 8,
    backgroundColor: '#999999',
    borderRadius: 1,
  },
  phoneIconShape: {
    width: 10,
    height: 14,
    backgroundColor: '#999999',
    borderRadius: 2,
  },
  methodText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
    fontFamily: 'System',
  },
  methodTextActive: {
    color: '#1A1A1A',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  formHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  loginIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FF8C42',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  userIcon: {
    width: 20,
    height: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: 'System',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#1A1A1A',
    fontWeight: '600',
    marginBottom: 8,
    fontFamily: 'System',
  },
  textInput: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#1A1A1A',
    backgroundColor: '#FFFFFF',
    fontFamily: 'System',
  },
  phoneInputContainer: {
    flexDirection: 'row',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  countryCode: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#F8F9FA',
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0',
  },
  boliviaFlag: {
    width: 24,
    height: 16,
    borderRadius: 2,
    overflow: 'hidden',
    marginRight: 8,
  },
  flagRed: {
    flex: 1,
    backgroundColor: '#D52B1E',
  },
  flagYellow: {
    flex: 1,
    backgroundColor: '#FFD23F',
  },
  flagGreen: {
    flex: 1,
    backgroundColor: '#007934',
  },
  countryCodeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    fontFamily: 'System',
  },
  phoneInput: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#1A1A1A',
    fontFamily: 'System',
  },
  pinInput: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 16,
    fontSize: 20,
    color: '#1A1A1A',
    backgroundColor: '#FFFFFF',
    fontFamily: 'System',
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 8,
  },
  inputFocused: {
    borderColor: '#FF8C42',
    shadowColor: '#FF8C42',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  inputError: {
    borderColor: '#FF6B35',
  },
  errorText: {
    fontSize: 12,
    color: '#FF6B35',
    marginTop: 4,
    fontFamily: 'System',
  },
  forgotPinButton: {
    alignItems: 'center',
    marginBottom: 16,
  },
  forgotPinText: {
    fontSize: 14,
    color: '#FF8C42',
    fontWeight: '600',
    fontFamily: 'System',
  },
  infoCardSmall: {
    flexDirection: 'row',
    backgroundColor: '#FFF8F2',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#FFD23F',
  },
  infoIconSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFE8D6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  keyIcon: {
    width: 16,
    height: 12,
    backgroundColor: '#FF8C42',
    borderRadius: 6,
  },
  infoContentSmall: {
    flex: 1,
  },
  infoTitleSmall: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
    fontFamily: 'System',
  },
  infoDescriptionSmall: {
    fontSize: 11,
    color: '#666666',
    lineHeight: 14,
    fontFamily: 'System',
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF8C42',
    height: 56,
    borderRadius: 16,
    paddingHorizontal: 24,
    marginBottom: 24,
    shadowColor: '#FF8C42',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  loginButtonDisabled: {
    backgroundColor: '#CCCCCC',
    shadowOpacity: 0,
    elevation: 0,
  },
  loginButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'System',
  },
  loginButtonTextDisabled: {
    color: '#999999',
  },
  loginButtonIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  loginButtonArrow: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FF8C42',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  registerText: {
    fontSize: 14,
    color: '#666666',
    fontFamily: 'System',
  },
  registerLink: {
    fontSize: 14,
    color: '#FF8C42',
    fontWeight: '600',
    fontFamily: 'System',
  },
});
