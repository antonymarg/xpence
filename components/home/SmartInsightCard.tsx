import Text from "@/components/Text";
import { theme } from "@/constants/theme";
import usePriceFormatter from "@/hooks/usePriceFormatter";
import { Ionicons } from "@expo/vector-icons";
import React, { ComponentProps } from "react";
import { Trans, useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import Card from "../Card";

interface SmartInsightProps {
  remaining: number
  wants: number
  savings: number
}

interface Insight {
  icon: ComponentProps<typeof Ionicons>["name"]
  color: string
  background: string
  title: string
  i18nKey: string
  values: Record<string, string | number>
}


function SmartInsightCard({ remaining, wants, savings }: SmartInsightProps) {
  const { t } = useTranslation();
  const formatCurrency = usePriceFormatter();
  const today = new Date()
  const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

  const remainingDays = lastDayOfMonth - today.getDate() + 1
  const overAmount = Math.max(-remaining, 0)

  const getInsight = (): Insight => {
    if (remaining > 0) {
      return {
        icon: "bulb",
        color: theme.colors.primaryOrange,
        background: theme.colors.primaryOrangeBg,
        title: t("home.dailyTipTitle"),
        i18nKey: "home.dailyTip",
        values: { amount: formatCurrency(remaining / remainingDays) },
      }
    }

    const overBudget = {
      icon: "alert-circle",
      color: theme.colors.primaryRed,
      background: theme.colors.primaryRedBg,
      title: t("home.overLimit"),
    } as const

    if (overAmount === 0) {
      return { ...overBudget, i18nKey: "home.budgetUsedUp", values: {} }
    }

    if (savings >= overAmount) {
      return {
        icon: "trending-up",
        color: theme.colors.savings,
        background: theme.colors.savingsBg,
        title: t("home.savingsTipTitle"),
        i18nKey: "home.savingsTip",
        values: { amount: formatCurrency(overAmount) },
      }
    }

    return {
      ...overBudget,
      i18nKey: wants > 0 ? "home.overTipWants" : "home.overTipEssentials",
      values: { amount: formatCurrency(overAmount), count: remainingDays },
    }
  }

  const insight = getInsight()

  return (
    <Card>
      <View style={styles.container}>
        <View style={[styles.iconWrapper, { backgroundColor: insight.background }]}>
          <Ionicons name={insight.icon} size={24} color={insight.color} />
        </View>
        <Text weight="bold" size="lg">{insight.title}</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.mainText}>
          <Trans
            i18nKey={insight.i18nKey}
            values={insight.values}
            count={insight.values.count as number | undefined}
            components={{ bold: <Text weight="bold" /> }}
          />
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: theme.spacing.md,
    alignItems: 'center',
    marginBottom: theme.spacing.sm
  },
  textContainer: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  iconWrapper: {
    borderRadius: theme.borderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing.sm,
    height: 50,
  },
  mainText: {
    color: theme.colors.textLight,
    fontSize: theme.typography.sizes.md,
    paddingBottom: theme.spacing.sm,
  },
});

export default SmartInsightCard;
