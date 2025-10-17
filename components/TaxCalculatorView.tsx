import React, { useState, useMemo } from 'react';

const TaxCalculatorView: React.FC = () => {
    const [grossIncome, setGrossIncome] = useState<string>('');
    const [calculated, setCalculated] = useState(false);
    
    const results = useMemo(() => {
        const income = parseFloat(grossIncome);
        if (isNaN(income) || income <= 0) {
            return { chargeableIncome: 0, taxPayable: 0 };
        }
        
        // According to URA rules for individual landlords:
        // Chargeable income is 75% of gross rental income.
        const chargeableIncome = income * 0.75;
        // The tax rate is 12% of the chargeable income.
        const taxPayable = chargeableIncome * 0.12;
        
        return { chargeableIncome, taxPayable };
    }, [grossIncome]);
    
    const handleCalculate = (e: React.FormEvent) => {
        e.preventDefault();
        setCalculated(true);
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="glass-effect p-8 rounded-xl">
                <h2 className="text-2xl font-bold mb-2 text-text-primary">Uganda Rental Tax Calculator</h2>
                <p className="text-text-secondary mb-6">For Individual Landlords</p>
                
                <form onSubmit={handleCalculate} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                    <div className="md:col-span-2">
                        <label htmlFor="grossIncome" className="block text-sm font-medium text-text-secondary">
                            Gross Annual Rental Income (UGX)
                        </label>
                        <input
                            type="number"
                            id="grossIncome"
                            value={grossIncome}
                            onChange={(e) => {
                                setGrossIncome(e.target.value);
                                setCalculated(false);
                            }}
                            placeholder="e.g., 12000000"
                            className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-3 text-lg focus:ring-accent focus:border-accent"
                            required
                        />
                    </div>
                    <button type="submit" className="bg-accent text-primary font-semibold py-3 px-6 rounded-lg hover:bg-accent-hover transition-colors h-full shadow-lg shadow-accent/20">
                        Calculate Tax
                    </button>
                </form>
                
                {calculated && (
                    <div className="mt-8 border-t border-border-color pt-6">
                        <h3 className="text-xl font-semibold mb-4 text-text-primary">Calculation Results</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-secondary/50 p-4 rounded-lg">
                                <p className="text-sm text-text-secondary">Chargeable Income</p>
                                <p className="text-2xl font-bold text-accent">
                                    {results.chargeableIncome.toLocaleString('en-US', { style: 'currency', currency: 'UGX' })}
                                </p>
                            </div>
                            <div className="bg-secondary/50 p-4 rounded-lg">
                                <p className="text-sm text-text-secondary">Total Tax Payable</p>
                                <p className="text-2xl font-bold text-status-green">
                                    {results.taxPayable.toLocaleString('en-US', { style: 'currency', currency: 'UGX' })}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
                
                <div className="mt-8 text-sm text-text-secondary space-y-3 p-4 bg-secondary/30 rounded-lg border border-border-color">
                    <h4 className="font-semibold text-base text-text-primary">How is this calculated?</h4>
                    <p>This calculator is based on the Uganda Revenue Authority (URA) regulations for rental income tax for <strong className="font-medium text-text-primary">resident individuals</strong> as of the Income Tax (Amendment) Act, 2021.</p>
                    <ul className="list-disc list-inside space-y-1">
                        <li><strong className="font-medium text-text-primary">Chargeable Income:</strong> This is 75% of your gross rental income for the year. The remaining 25% is considered to cover any expenses and is not taxed.</li>
                        <li><strong className="font-medium text-text-primary">Tax Rate:</strong> A flat rate of 12% is applied to the chargeable income.</li>
                        <li><strong className="font-medium text-text-primary">Formula:</strong> Tax = (Gross Annual Rental Income × 75%) × 12%</li>
                    </ul>
                    <p className="pt-2 text-xs italic">Disclaimer: This tool is for estimation purposes only. Please consult with a tax professional for official financial advice.</p>
                </div>
            </div>
        </div>
    );
};

export default TaxCalculatorView;