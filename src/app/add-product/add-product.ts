import { Component, inject } from '@angular/core';

import { CommonModule } from '@angular/common';

import { FormsModule } from '@angular/forms';

import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { ProductService } from '../services/product.service';

interface ProductEntry {
  name: string;
  price: number;
  category: string;
  stock: number;
  description: string;
  sizesInput: string;
  selectedFile: File | null;
  selectedFileName: string;
}

@Component({
  selector: 'app-add-product',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink
  ],
  templateUrl: './add-product.html',
  styleUrl: './add-product.css'
})

export class AddProduct {

  private productService = inject(ProductService);
  private router = inject(Router);

  products: ProductEntry[] = [
    this.createEmptyProduct(),
    this.createEmptyProduct()
  ];

  isLoading = false;

  successMessage = '';

  errorMessage = '';

  onFileSelected(event: Event, index: number): void {
    const input =
      event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    this.products[index].selectedFile = file;
    this.products[index].selectedFileName = file.name;
  }

  addProduct(): void {
    this.successMessage = '';
    this.errorMessage = '';

    for (let index = 0; index < this.products.length; index++) {
      const product = this.products[index];

      if (!product.name.trim()) {
        this.errorMessage = `Please enter a name for Product ${index + 1}.`;
        return;
      }

      if (!product.category) {
        this.errorMessage = `Please select a category for Product ${index + 1}.`;
        return;
      }

      if (!product.selectedFile) {
        this.errorMessage = `Please select an image for Product ${index + 1}.`;
        return;
      }
    }

    this.isLoading = true;
    const uploads = this.products.map(product => {
      const formData = new FormData();
      const sizes = product.sizesInput
        .split(',')
        .map(size => size.trim())
        .filter(size => size.length > 0);

      formData.append('name', product.name);
      formData.append('price', product.price.toString());
      formData.append('category', product.category);
      formData.append('stock', product.stock.toString());
      formData.append('description', product.description);
      formData.append('sizes', JSON.stringify(sizes));
      formData.append('image', product.selectedFile as File);

      return this.productService.addProduct(formData);
    });

    forkJoin(uploads).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = 'Both products uploaded successfully!';
        this.products = [
          this.createEmptyProduct(),
          this.createEmptyProduct()
        ];

        setTimeout(() => {
          this.router.navigate(['/admin/dashboard']);
        }, 800);
      },
      error: (error: any) => {
        this.isLoading = false;
        this.errorMessage =
          error.error?.message ||
          'Could not upload both products. Please try again.';
      }
    });
  }

  private createEmptyProduct(): ProductEntry {
    return {
      name: '',
      price: 0,
      category: '',
      stock: 0,
      description: '',
      sizesInput: '',
      selectedFile: null,
      selectedFileName: ''
    };
  }
}