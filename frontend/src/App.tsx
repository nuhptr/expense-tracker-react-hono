/**
 * @fileoverview Akar komposisi aplikasi tipis yang menghubungkan gateway autentikasi, pengeluaran, ViewModel, dan tampilan MVVM.
 */

import { useMemo } from "react"

import { BetterAuthGateway } from "@models/auth.gateway"
import { HonoRpcExpenseGateway } from "@models/expense.gateway"
import { createAuthViewModel } from "@viewmodels/auth.viewmodel"
import { createExpenseViewModel } from "@viewmodels/expense.viewmodel"
import { useAuthViewModel } from "@viewmodels/use-auth-viewmodel"
import { useExpenseViewModel } from "@viewmodels/use-expense-viewmodel"
import { AuthCard } from "@views/components/auth-card"
import { SessionBanner } from "@views/components/session-banner"
import { ApplicationLayout } from "@views/layouts/application-layout"
import { ExpenseOverviewSection } from "@views/sections/expense-overview-section"

/**
 * Komponen root React yang mengikat {@link BetterAuthGateway}, {@link HonoRpcExpenseGateway}, dan ViewModel ke tampilan.
 */
export function App() {
   const authViewModel = useMemo(() => {
      const authGateway = new BetterAuthGateway()
      return createAuthViewModel(authGateway)
   }, [])

   const expenseViewModel = useMemo(() => {
      const expenseGateway = new HonoRpcExpenseGateway()
      return createExpenseViewModel(expenseGateway)
   }, [])

   const authState = useAuthViewModel(authViewModel)
   const expenseState = useExpenseViewModel(expenseViewModel, Boolean(authState.user))

   return (
      <ApplicationLayout
         title="Expense Tracker"
         subtitle="Monitor your spending and manage recorded expenses."
      >
         {authState.isLoading ? (
            <p aria-live="polite" className="py-8 text-center text-sm text-muted-foreground">
               Checking session...
            </p>
         ) : !authState.user ? (
            <AuthCard
               isSubmitting={authState.isSubmitting}
               errorMessage={authState.errorMessage}
               onSignIn={authState.signIn}
               onSignUp={authState.signUp}
            />
         ) : (
            <div className="flex flex-col gap-3">
               <SessionBanner
                  user={authState.user}
                  isSubmitting={authState.isSubmitting}
                  onSignOut={() => {
                     void authState.signOut()
                  }}
               />
               <ExpenseOverviewSection
                  expenses={expenseState.expenses}
                  formattedTotalSpent={expenseState.formattedTotalSpent}
                  isLoading={expenseState.isLoading}
                  isCreatingExpense={expenseState.isCreatingExpense}
                  deletingExpenseIdentifier={expenseState.deletingExpenseIdentifier}
                  errorMessage={expenseState.errorMessage}
                  onRefresh={() => {
                     void expenseState.reloadExpenses()
                  }}
                  onAddExpense={(expenseInput) => expenseState.createExpense(expenseInput)}
                  onDeleteExpense={(expenseIdentifier) => {
                     void expenseState.removeExpense(expenseIdentifier)
                  }}
               />
            </div>
         )}
      </ApplicationLayout>
   )
}

export default App
