import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput } from 'react-native';

import {
  useCareAverage,
  useCares,
  useCouple,
  useLiveCares,
  useRedeemInvite,
  useSession,
  useSharedStatus,
  useSignOut,
  useUnlink,
} from '@/data';
import { normalizeCode } from '@/domain/pairing';
import { careSummary } from '@/domain/care';
import { useTheme } from '@/theme/useTheme';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { TodayCares } from '@/ui/cares/TodayCares';
import { Loading } from '@/ui/Loading';
import { confirmUnlink } from '@/ui/pairing/confirmUnlink';
import { Digits } from '@/ui/pairing/Digits';
import { PartnerStatus } from '@/ui/pairing/PartnerStatus';
import { Scanner } from '@/ui/pairing/Scanner';
import { Screen } from '@/ui/Screen';
import { Body, ErrorText, Title } from '@/ui/text';
import { useToday } from '@/ui/useToday';

export default function Companion() {
  const { colors, fonts, fontSize, radius, spacing } = useTheme();
  const signOut = useSignOut();
  const session = useSession();
  const userId = session.status === 'signedIn' ? session.userId : null;
  const couple = useCouple(userId, 10_000);
  const redeem = useRedeemInvite(userId);
  const unlink = useUnlink(userId);
  const shared = useSharedStatus(userId, couple.data);
  const today = useToday();
  // Los cuidados empiezan cuando ella confirma y publica.
  const careCouple = shared.data ? couple.data : null;
  const cares = useCares(userId, careCouple ?? undefined, { day: today });
  const average = useCareAverage(careCouple?.id);
  useLiveCares(careCouple?.id);
  const summary = careSummary(
    average.data ?? null,
    cares.data?.some((care) => care.status === 'pendiente') ?? false,
    shared.data?.lastMood?.at,
  );
  const [text, setText] = useState('');
  const [scanning, setScanning] = useState(false);
  const code = normalizeCode(text);
  const linked = couple.data;

  return (
    <Screen>
      <Title>{linked ? 'Tu pareja' : 'Vincúlate con tu pareja'}</Title>
      {linked === undefined && <Loading error={couple.error} retry={() => void couple.refetch()} />}
      {linked === null && (
        <>
          <ErrorText error={couple.error} />
          <Body>Escanea su código QR o escribe el código que aparece en su app.</Body>
          {scanning ? (
            <Scanner
              onCancel={() => setScanning(false)}
              onScan={(invite) => {
                setScanning(false);
                redeem.mutate(invite);
              }}
            />
          ) : (
            <Button
              label="Escanear código QR"
              variant="outline"
              onPress={() => setScanning(true)}
            />
          )}
          <Body>O escribe el código</Body>
          <TextInput
            accessibilityLabel="Código de tu pareja"
            autoCapitalize="characters"
            autoCorrect={false}
            placeholder="LUNA-XXXX"
            placeholderTextColor={colors.primary}
            value={text}
            onChangeText={(value) => setText(value.toUpperCase())}
            maxLength={12}
            style={{
              minHeight: 54,
              borderWidth: 2,
              borderColor: colors.soft,
              borderRadius: radius.sm,
              paddingHorizontal: spacing.lg,
              backgroundColor: colors.surface,
              color: colors.text,
              fontFamily: fonts.bodyBold,
              fontSize: fontSize.md,
              letterSpacing: 2,
            }}
          />
          <Button
            label="Vincular"
            disabled={!code || redeem.isPending}
            onPress={() => code && redeem.mutate({ code })}
          />
          <ErrorText error={redeem.error} />
        </>
      )}
      {linked && (
        <>
          {shared.data ? (
            <PartnerStatus status={shared.data} today={today} cares={summary}>
              <TodayCares
                userId={userId!}
                couple={linked}
                today={today}
                cares={cares.data ?? []}
                summary={summary}
                error={cares.error ?? average.error}
              />
            </PartnerStatus>
          ) : (
            // Los dígitos no esperan a esta consulta: ella los necesita para confirmar.
            <>
              <Card>
                <Body>Ya están vinculados. Ella debe ver estos mismos seis dígitos:</Body>
                <Digits>{linked.digits}</Digits>
                <Body>
                  Cuando los confirme y abra su app, verás aquí su fase y cómo acompañarla.
                </Body>
              </Card>
              <ErrorText error={shared.error} />
            </>
          )}
          <Button
            label="Desvincular"
            variant="link"
            disabled={unlink.isPending}
            onPress={() => confirmUnlink(() => unlink.mutate(linked.id))}
          />
        </>
      )}
      <ErrorText error={unlink.error} />
      <Button
        label="Generar una frase nueva"
        variant="outline"
        onPress={() => router.push('/new-phrase')}
      />
      <Button label="Cerrar sesión" variant="link" onPress={() => signOut.mutate()} />
      <ErrorText error={signOut.error} />
    </Screen>
  );
}
